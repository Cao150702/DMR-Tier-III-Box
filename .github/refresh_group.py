"""Refresh group.json with a WeChat group QR and its printed YYYY-MM-DD date."""
import base64
from datetime import datetime, timedelta, timezone
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[1]
TODAY = datetime.now(timezone(timedelta(hours=8))).date()


def read_code(path):
    proc = subprocess.run(
        ["zbarimg", "-q", "--raw", "-S", "*.disable", "-S", "qrcode.enable",
         "-S", "*.test-inverted=1", str(path.resolve())],
        capture_output=True, timeout=15,
    )
    data = proc.stdout.rstrip(b"\n")
    if proc.returncode or not re.fullmatch(rb"https://weixin\.qq\.com/g/[A-Za-z0-9_-]+", data):
        raise SystemExit("Expected one WeChat group QR")
    return data


def refresh(source, expires):
    if not TODAY < expires <= TODAY + timedelta(days=8):
        raise SystemExit("Check the date printed on this week's code")
    original = read_code(source)
    dest = ROOT / "group.json"
    with tempfile.TemporaryDirectory() as work:
        clean = Path(work) / "code.png"
        subprocess.run(["qrencode", "-l", "M", "-s", "10", "-m", "4", "-o", str(clean)],
                       input=original, check=True, timeout=15)
        if read_code(clean) != original:
            raise SystemExit("Re-encoded group code mismatch")
        png = base64.b64encode(clean.read_bytes()).decode("ascii")
    doc = {"expires": expires.isoformat(), "png": png}
    if dest.exists():
        previous = json.loads(dest.read_text())
        if previous == doc:
            print("Already current")
            return
        if doc["expires"] < previous["expires"] or png == previous["png"]:
            raise SystemExit("Refuse an older code or a date extension on unchanged data")
    with tempfile.NamedTemporaryFile(mode="w", dir=ROOT, delete=False) as tmp:
        tmp.write(json.dumps(doc, indent=2) + "\n")
    os.replace(tmp.name, dest)
    print("Verified group QR, rotate by", doc["expires"])


if __name__ == "__main__":
    if len(sys.argv) != 3:
        raise SystemExit("usage: refresh_group.py LOCAL_SCREENSHOT YYYY-MM-DD")
    refresh(Path(sys.argv[1]), datetime.strptime(sys.argv[2], "%Y-%m-%d").date())
