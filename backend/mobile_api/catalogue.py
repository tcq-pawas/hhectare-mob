"""Keep only the last complete public catalogue for brief upstream outages."""
from hashlib import sha256
import json
import os
from pathlib import Path
from tempfile import NamedTemporaryFile
import time

from django.conf import settings

from .x_realtors import XRealtorsAPIError, list_properties


MAX_AGE = 24 * 60 * 60


def _path():
    origin = sha256(settings.X_REALTORS_API_BASE_URL.encode()).hexdigest()[:16]
    return Path(settings.BASE_DIR) / ".listing-cache" / f"public-{origin}.json"


def _save(path, rows):
    temp = None
    try:
        path.parent.mkdir(exist_ok=True)
        with NamedTemporaryFile(mode="w", dir=path.parent, encoding="utf-8", delete=False) as out:
            temp = Path(out.name)
            json.dump(rows, out)
        os.replace(temp, path)
    except OSError:
        # A read-only deployment should still serve live data.
        if temp:
            try:
                temp.unlink(missing_ok=True)
            except OSError:
                pass


def _read(path):
    try:
        if time.time() - path.stat().st_mtime > MAX_AGE:
            return None
        rows = json.loads(path.read_text(encoding="utf-8"))
        if isinstance(rows, list) and all(isinstance(row, dict) and "id" in row for row in rows):
            return rows
    except (OSError, ValueError):
        pass
    return None


def catalogue(search):
    if search.strip():
        return list_properties(search), False
    path = _path()
    try:
        rows = list_properties()
    except XRealtorsAPIError as error:
        cached = _read(path) if error.transient else None
        if not cached:
            raise
        return cached, True
    _save(path, rows)
    return rows, False
