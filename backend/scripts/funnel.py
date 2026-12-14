#!/usr/bin/env python3
"""Shows how far coaches get towards buying, from the anonymous counts in event_counts.

    funnel.py [days]            Totals per step and platform for the last days (default 28)
    funnel.py [days] --daily    The same, one line per day

Uses the settings in backend/.env or the hosting panel (see server_settings.py). Prints counts only.
"""
import sys
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

import mysql.connector  # noqa: E402

from coachmate_api.config import db_config_from_env  # noqa: E402
from coachmate_api.events import EVENTS  # noqa: E402
from scripts.server_settings import load_settings  # noqa: E402


def main(args):
    daily = '--daily' in args
    numbers = [arg for arg in args if arg != '--daily']
    days = int(numbers[0]) if numbers else 28
    load_settings()
    connection = mysql.connector.connect(**db_config_from_env())
    cursor = connection.cursor()
    group = 'day, ' if daily else ''
    cursor.execute(
        f'SELECT {group}event, platform, SUM(hits) FROM event_counts '
        'WHERE day > UTC_DATE() - INTERVAL %s DAY '
        f'GROUP BY {group}event, platform',
        (days,),
    )
    rows = cursor.fetchall()
    connection.close()

    platforms = sorted({row[-2] for row in rows}) or ['ios', 'android']
    periods = sorted({row[0] for row in rows}) if daily else [None]
    print(f'Last {days} days')
    for period in periods:
        if daily:
            print(f'\n{period}')
        totals = {}
        for row in rows:
            if daily and row[0] != period:
                continue
            event, platform, hits = row[-3], row[-2], int(row[-1])
            totals[(event, platform)] = hits
        print(f"{'':20}" + ''.join(f'{p:>9}' for p in platforms) + f"{'total':>9}")
        for event in EVENTS:
            counts = [totals.get((event, p), 0) for p in platforms]
            print(f'{event:20}' + ''.join(f'{c:>9}' for c in counts) + f'{sum(counts):>9}')


if __name__ == '__main__':
    main(sys.argv[1:])
