#!/bin/bash
# Desktop screenshot of a page in design/pixel.
# usage: tools/shot.sh <page.html> <out.png> [width=1440] [height=900] [scale=1]
# Output goes to design/pixel/shots/<out.png>. Needs Chrome or Edge (set CHROME to override the path).
set -e
D="$(cd "$(dirname "$0")/.." && pwd)"
CHROME="${CHROME:-}"
if [ -z "$CHROME" ]; then
  for c in "/c/Program Files/Google/Chrome/Application/chrome.exe" "/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" "$(command -v google-chrome)" "$(command -v chromium)"; do
    [ -n "$c" ] && [ -x "$c" ] && CHROME="$c" && break
  done
fi
W="${3:-1440}"; H="${4:-900}"; S="${5:-1}"
P() { if command -v cygpath >/dev/null 2>&1; then cygpath -m "$1"; else echo "$1"; fi; }
"$CHROME" --headless=new --disable-gpu --hide-scrollbars --allow-file-access-from-files --force-device-scale-factor="$S" \
  --window-size="$W,$H" --virtual-time-budget=3000 --screenshot="$(P "$D/shots/$2")" "file:///$(P "$D/$1")" 2>&1 | tail -1
