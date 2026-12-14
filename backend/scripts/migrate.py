#!/usr/bin/env python3
"""Applies new database migrations using the settings in backend/.env or the hosting panel. Run on each deploy."""
import sys
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from coachmate_api.config import db_config_from_env  # noqa: E402
from coachmate_api.migrations import migrate  # noqa: E402
from scripts.server_settings import load_settings  # noqa: E402

load_settings()
applied = migrate(db_config_from_env())
print('Applied: ' + ', '.join(applied) if applied else 'Already up to date')
