"""Hourly health check for the deployed Headroom app (no model, no tokens).

Checks, in order:
  1. The home page answers 200 and looks like the app.
  2. /api/rate answers 200 with a numeric rate between 1 and 20.

Status:
  ok        page up, rate source is "live" or "cached"
  degraded  page up, rate source is "fallback" (FRED or the FRED key is the problem)
  down      page or /api/rate failed twice in a row

It only speaks up when the status changes, and again every 6 hours while the
status is not "ok", so a long outage is not silent and a good hour costs nothing.

The cron message is the base URL, for example https://headroom-jade-one.vercel.app
"""

import json
import time
import urllib.request
from pathlib import Path

from kiro_crew.cron_script import Report, Skip

DEFAULT_BASE = "https://headroom-jade-one.vercel.app"
STATE_FILE = Path.home() / ".kiro" / "crew" / "workspace" / ".headroom-health.json"
REMIND_EVERY_SECS = 6 * 3600
TIMEOUT_SECS = 15


def _get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "headroom-health-check"})
    with urllib.request.urlopen(req, timeout=TIMEOUT_SECS) as resp:
        return resp.status, resp.read().decode("utf-8", "replace")


def _check_once(base):
    """Return (status, detail)."""
    try:
        code, body = _get(base + "/")
        if code != 200 or 'id="root"' not in body:
            return "down", f"home page returned {code} and does not look like the app"
    except Exception as exc:  # network error, timeout, HTTP error
        return "down", f"home page failed: {exc}"

    try:
        code, body = _get(base + "/api/rate")
        data = json.loads(body)
        rate = data.get("rate")
        source = data.get("source")
        if code != 200 or not isinstance(rate, (int, float)) or not (1 <= rate <= 20):
            return "down", f"/api/rate returned {code} with an unusable body: {body[:120]}"
    except Exception as exc:
        return "down", f"/api/rate failed: {exc}"

    if source == "fallback":
        return "degraded", f"page is up but the rate is the 7.00% fallback (FRED or the FRED key is failing)"
    return "ok", f"page and API are up, rate {rate:.2f}% ({source})"


def _check(base):
    status, detail = _check_once(base)
    if status == "down":  # one retry, so a blip does not raise an alarm
        time.sleep(10)
        status, detail = _check_once(base)
    return status, detail


def _load():
    try:
        return json.loads(STATE_FILE.read_text())
    except Exception:
        return {}


def _save(state):
    try:
        STATE_FILE.parent.mkdir(parents=True, exist_ok=True)
        STATE_FILE.write_text(json.dumps(state))
    except Exception:
        pass  # a missing state file only means the next tick may repeat an alert


LABEL = {"ok": "RUNNING", "degraded": "DEGRADED", "down": "DOWN"}


def run(ctx):
    base = (ctx.message or "").strip().rstrip("/") or DEFAULT_BASE
    status, detail = _check(base)
    now = time.time()

    state = _load()
    previous = state.get("status")
    last_alert = state.get("last_alert", 0)

    changed = status != previous
    reminder = status != "ok" and now - last_alert >= REMIND_EVERY_SECS

    if not changed and not reminder:
        raise Skip()

    _save({"status": status, "last_alert": now})

    if previous is None:
        lead = f"Headroom health check started: {LABEL[status]}"
    elif changed and status == "ok":
        lead = "Headroom is back: RUNNING"
    elif changed:
        lead = f"Headroom is {LABEL[status]}"
    else:
        lead = f"Headroom is still {LABEL[status]}"

    raise Report(f"{lead}\n{detail}\n{base}")
