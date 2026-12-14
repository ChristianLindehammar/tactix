"""Anonymous counts of how far coaches get towards buying, so we can see where they stop. Only a
total per day is kept: no account, device or address, and the request needs no token."""
import datetime
import re

from flask import Blueprint, current_app, jsonify, request

from .db import get_db
from .rate_limit import client_address, rate_limited

bp = Blueprint('events', __name__)

# In the order a coach meets them
EVENTS = (
    'salesPageShown',
    'freeExerciseOpened',
    'buyTapped',
    'signInShown',
    'signedIn',
    'purchased',
    'purchaseCancelled',
    'purchaseFailed',
)
PLATFORMS = ('ios', 'android', 'web')
VERSION = re.compile(r'\d{1,3}(\.\d{1,3}){1,2}')


@bp.post('/events')
@rate_limited('events', client_address)
def count_event():
    body = request.get_json(silent=True)
    if not isinstance(body, dict):
        return jsonify({'error': 'invalidEvent'}), 400
    event, platform, version = body.get('event'), body.get('platform'), body.get('version')
    if event not in EVENTS or platform not in PLATFORMS or not isinstance(version, str) or not VERSION.fullmatch(version):
        return jsonify({'error': 'invalidEvent'}), 400
    day = datetime.datetime.fromtimestamp(current_app.config['CLOCK'](), datetime.timezone.utc).date()
    connection = get_db()
    cursor = connection.cursor()
    cursor.execute(
        'INSERT INTO event_counts (day, event, platform, app_version, hits) VALUES (%s, %s, %s, %s, 1) '
        'ON DUPLICATE KEY UPDATE hits = hits + 1',
        (day, event, platform, version),
    )
    connection.commit()
    cursor.close()
    return '', 204
