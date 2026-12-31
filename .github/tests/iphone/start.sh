#!/bin/bash
# Zet op een Mac (GitHub Actions) alles klaar voor iphone/test.js: een lokale kopie van de site en Appium. Geen database, geen geheimen.
set -euo pipefail
T=/tmp/t; mkdir -p $T/foto; cd "$(dirname "$0")/../../.."
npm install -g appium@4 >/dev/null; appium driver install xcuitest@13.17.4 >/dev/null
appium driver run xcuitest download-wda -- --kind=sim --platform=iOS --outdir=$T/wda
# De simulator tekent zonder grafische chip. Alleen in deze testkopie gaat daarom het bewegende licht uit, en bij deel "rits" het doek op lage scherpte.
if [ "$1" = rits ]; then sed -i '' 's/const d=Math.min(devicePixelRatio||1,smal?1.6:1.25)/const d=.3/' preview/uitleg/rits.js
else sed -i '' "s/getContext('webgl'/getContext('uit'/" preview/uitleg/rits.js; fi
sed -i '' "s/getContext('webgl'/getContext('uit'/" preview/uitleg/uitleg.js preview/v3/v3.js
sed -i '' -E 's/<2\?2:Math\.min\([A-Za-z]+,3\)/<2?.6:.6/' preview/thuis/telefoon.js; grep -q '<2?.6:.6' preview/thuis/telefoon.js
sed -i '' 's/devicePixelRatio||1/.6/g' preview/thuis/theater/theater-*.js; grep -q 'Math.min(.6' preview/thuis/theater/theater-*.js
nohup python3 -m http.server 8099 --bind 127.0.0.1 >$T/web.log 2>&1 &
nohup appium --port 4723 --log-level info --log-timestamp >$T/appium.log 2>&1 &
for _ in $(seq 60); do curl -sf http://127.0.0.1:4723/status >/dev/null && curl -sf -o /dev/null http://127.0.0.1:8099/preview/voor-stellen.html && exit 0; sleep 1; done
echo "server of appium start niet"; tail -20 $T/*.log; exit 1
