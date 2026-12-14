"""Loads the database settings for the scripts here: from backend/.env or, when there's none, from the
app's variables in CloudLinux's Python app panel, as scripts/backup_db.sh does. Never prints them."""
import json
import os
import sys
from pathlib import Path

from dotenv import load_dotenv

BACKEND_DIR = Path(__file__).resolve().parent.parent
SELECTOR_FILE = Path.home() / '.cl.selector' / 'python-selector.json'
DB_SETTINGS = ('DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER', 'DB_PASS')


def load_settings():
    if (BACKEND_DIR / '.env').exists():
        load_dotenv(BACKEND_DIR / '.env')
        return
    if not SELECTOR_FILE.exists():
        return
    root = os.path.realpath(BACKEND_DIR)
    apps = json.loads(SELECTOR_FILE.read_text(encoding='utf-8'))
    for app_root, app in apps.items():
        if os.path.realpath(Path.home() / app_root) == root:
            # Settings already in the environment win, so a run can point somewhere else
            for name, value in (app.get('env_vars') or {}).items():
                if name in DB_SETTINGS:
                    os.environ.setdefault(name, str(value))
            return
    sys.exit(f'No app with the root {root} in {SELECTOR_FILE}')
