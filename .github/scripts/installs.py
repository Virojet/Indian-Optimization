"""Refresh the README badge from the public counter without counting a visit."""
from pathlib import Path
import json
import re
import time
import urllib.request

URL = "https://abacus.jasoncameron.dev/get/virojet-indian-optimization/installs"
BADGE = Path(__file__).resolve().parents[2] / "assets/installs.svg"
BASELINE = 200  # Already included in Abacus. Never add this number to a reading.


def render(value):
    label = f"{value:,}"
    width = 12 + 7 * len(label)
    return f"""<svg xmlns="http://www.w3.org/2000/svg" width="{55 + width}" height="20" role="img" aria-label="installs: {label}">
  <title>installs: {label}</title>
  <path fill="#555" d="M0 0h55v20H0z"/>
  <path fill="#2ea44f" d="M55 0h{width}v20H55z"/>
  <g fill="#fff" text-anchor="middle" font-family="Verdana,Geneva,sans-serif" font-size="11">
    <text x="27.5" y="14">installs</text>
    <text x="{55 + width / 2:g}" y="14">{label}</text>
  </g>
</svg>
"""


def update(value, path=BADGE):
    old = path.read_text(encoding="utf-8")
    previous = int(re.search(r"<title>installs: ([0-9,]+)</title>", old)[1].replace(",", ""))
    if type(value) is not int or value < max(previous, BASELINE):
        raise ValueError("invalid or decreasing install total")
    svg = render(value)
    if svg != old:
        path.write_text(svg, encoding="utf-8", newline="\n")
    print(f"Installs: {value:,}")


def main():
    for attempt in range(3):
        try:
            with urllib.request.urlopen(URL, timeout=30) as response:
                value = json.load(response)["value"]
            update(value)
            return
        except (OSError, ValueError, TypeError, KeyError) as exc:
            if attempt == 2:
                raise SystemExit(f"Counter unavailable ({exc}). Kept the last badge.") from exc
            time.sleep(10)


if __name__ == "__main__":
    main()
