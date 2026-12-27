#!/bin/bash
# Phone screenshot (390 x 844 CSS px) of a page in design/pixel. Headless Chrome refuses windows narrower than
# about 500 px, so the page is loaded in a 390 px iframe inside a 500 px window and the left part is cropped.
# usage: tools/phone.sh <page.html> <out.png> [scale=2] [height=844]     (needs Chrome/Edge and Python with Pillow)
set -e
D="$(cd "$(dirname "$0")/.." && pwd)"
CHROME="${CHROME:-}"
if [ -z "$CHROME" ]; then
  for c in "/c/Program Files/Google/Chrome/Application/chrome.exe" "/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" "$(command -v google-chrome)" "$(command -v chromium)"; do
    [ -n "$c" ] && [ -x "$c" ] && CHROME="$c" && break
  done
fi
S="${3:-2}"; H="${4:-844}"
P() { if command -v cygpath >/dev/null 2>&1; then cygpath -m "$1"; else echo "$1"; fi; }
T="$(mktemp -d)"
echo "<!doctype html><body style='margin:0;background:#000'><iframe src='file:///$(P "$D/$1")' width=390 height=$H style='border:0;display:block'></iframe>" > "$T/wrap.html"
"$CHROME" --headless=new --disable-gpu --hide-scrollbars --allow-file-access-from-files --virtual-time-budget=3000 \
  --force-device-scale-factor="$S" --window-size=500,"$H" --screenshot="$(P "$T/wrap.png")" "file:///$(P "$T/wrap.html")" 2>&1 | tail -1
python -c "
from PIL import Image
im = Image.open('$(P "$T/wrap.png")'); s = $S
im.crop((0, 0, 390 * s, $H * s)).save('$(P "$D/shots/$2")'); print(im.size)"
rm -rf "$T"
