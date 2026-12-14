import datetime

import pytest

from coachmate_api import create_app
from coachmate_api.rate_limit import DEFAULT_LIMITS

DAY = 1_800_000_000.0  # 2027-01-15 08:00 UTC


class Clock:
    def __init__(self):
        self.now = DAY

    def __call__(self):
        return self.now


@pytest.fixture()
def clock():
    return Clock()


@pytest.fixture()
def api(db_config, clock):
    limits = {**DEFAULT_LIMITS, 'events': (3, 3600)}
    return create_app(db_config, limits=limits, clock=clock).test_client()


def count(api, event='buyTapped', platform='ios', version='2.4.1', **kwargs):
    return api.post('/events', json={'event': event, 'platform': platform, 'version': version}, **kwargs)


def test_counts_an_event_without_signing_in(api, rows):
    response = count(api)

    assert response.status_code == 204
    assert rows('SELECT day, event, platform, app_version, hits FROM event_counts') == [
        (datetime.date(2027, 1, 15), 'buyTapped', 'ios', '2.4.1', 1)
    ]


def test_adds_up_the_same_event_on_the_same_day(api, rows):
    count(api)
    count(api)

    assert rows('SELECT hits FROM event_counts') == [(2,)]


def test_keeps_days_platforms_and_versions_apart(api, rows, clock):
    count(api)
    count(api, platform='android')
    count(api, version='2.5.0', environ_base={'REMOTE_ADDR': '203.0.113.9'})
    clock.now = DAY + 86_400
    count(api, environ_base={'REMOTE_ADDR': '203.0.113.9'})

    assert len(rows('SELECT * FROM event_counts')) == 4


def test_stores_nothing_that_identifies_the_coach(api, register, rows):
    count(api, headers=register(), environ_base={'REMOTE_ADDR': '203.0.113.7'})

    columns = {row[0] for row in rows('SHOW COLUMNS FROM event_counts')}
    assert columns == {'day', 'event', 'platform', 'app_version', 'hits'}


@pytest.mark.parametrize(
    'body',
    [
        {'event': 'somethingElse', 'platform': 'ios', 'version': '2.4.1'},
        {'event': 'buyTapped', 'platform': 'windows', 'version': '2.4.1'},
        {'event': 'buyTapped', 'platform': 'ios', 'version': 'latest'},
        {'event': 'buyTapped', 'platform': 'ios', 'version': '2.4.1' * 10},
        {'event': 'buyTapped', 'platform': 'ios'},
        {'event': ['buyTapped'], 'platform': 'ios', 'version': '2.4.1'},
    ],
)
def test_turns_away_anything_but_a_known_event(api, rows, body):
    response = api.post('/events', json=body)

    assert response.status_code == 400
    assert response.get_json() == {'error': 'invalidEvent'}
    assert rows('SELECT * FROM event_counts') == []


def test_turns_away_a_body_that_is_not_json(api, rows):
    response = api.post('/events', data='event=buyTapped&platform=ios&version=2.4.1')

    assert response.status_code == 400
    assert rows('SELECT * FROM event_counts') == []


def test_stops_one_address_flooding_the_counts(api, rows):
    for _ in range(3):
        assert count(api, environ_base={'REMOTE_ADDR': '203.0.113.5'}).status_code == 204

    response = count(api, environ_base={'REMOTE_ADDR': '203.0.113.5'})

    assert response.status_code == 429
    assert rows('SELECT hits FROM event_counts') == [(3,)]
    assert count(api, environ_base={'REMOTE_ADDR': '198.51.100.2'}).status_code == 204
