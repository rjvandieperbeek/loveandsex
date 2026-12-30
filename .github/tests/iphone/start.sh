#!/bin/bash
# Zet op een Mac (GitHub Actions) alles klaar voor iphone/uitleg.js en iphone/spel.js: PHP, MariaDB, Appium. Alleen nepgegevens.
set -euo pipefail
T=/tmp/t; mkdir -p $T "$T/foto"; cd "$(dirname "$0")/../../.."
export HOMEBREW_NO_AUTO_UPDATE=1 HOMEBREW_NO_INSTALL_CLEANUP=1
[ "${1:-}" = spel ] && brew install -q mariadb php || brew install -q php
npm install -g appium@4 >/dev/null; appium driver install xcuitest@13.17.4 >/dev/null
appium driver run xcuitest download-wda -- --kind=sim --platform=iOS --outdir=$T/wda
if [ "${1:-}" = spel ]; then
  WW=$(openssl rand -hex 12)
  mariadb-install-db --datadir=$T/db --auth-root-authentication-method=normal >/dev/null 2>&1
  nohup mariadbd --no-defaults --datadir=$T/db --port=3399 --bind-address=127.0.0.1 --socket=$T/s.sock >$T/db.log 2>&1 &
  for _ in $(seq 40); do mariadb-admin -uroot -S $T/s.sock ping >/dev/null 2>&1 && break; sleep 1; done
  mariadb -uroot -S $T/s.sock -e "CREATE DATABASE t CHARACTER SET utf8mb4; CREATE USER t@'127.0.0.1' IDENTIFIED BY '$WW'; GRANT ALL ON t.* TO t@'127.0.0.1'; CREATE USER t@localhost IDENTIFIED BY '$WW'; GRANT ALL ON t.* TO t@localhost;"
  cat > $T/cfg.php <<P
<?php return ['site_url'=>'http://127.0.0.1:8099/','stripe_secret_key'=>'sk_test_nep','stripe_public_key'=>'pk_test_nep','stripe_test_url'=>'http://127.0.0.1:8097','db_host'=>'127.0.0.1:3399','db_name'=>'t','db_user'=>'t','db_pass'=>'$WW','mail_file'=>'$T/mail'];
P
  echo '{}' > $T/stand
  NEP_STRIPE=$T/stand nohup php -S 127.0.0.1:8097 .github/tests/nep-stripe.php >$T/st.log 2>&1 &
fi
# De simulator tekent zonder grafische chip. Daarom hier (alleen in deze testkopie) het bewegende doek en licht op lage scherpte.
sed -i '' 's/const d=Math.min(devicePixelRatio||1,smal?1.6:1.25)/const d=.3/' preview/uitleg/rits.js
sed -i '' 's/c.clientWidth\*\.5|0/c.clientWidth*.12|0/g' preview/uitleg/uitleg.js preview/v3/v3.js
sed -i '' 's/s-was>32/s-was>150/' preview/uitleg/uitleg.js; sed -i '' 's/s-vorig<32/s-vorig<150/' preview/v3/v3.js
git diff --stat
LAS_CONFIG=$T/cfg.php PHP_CLI_SERVER_WORKERS=12 nohup php -S 127.0.0.1:8099 >$T/web.log 2>&1 &
nohup appium --port 4723 --log-level info --log-timestamp >$T/appium.log 2>&1 &
for _ in $(seq 60); do curl -sf http://127.0.0.1:4723/status >/dev/null && curl -sf -o /dev/null http://127.0.0.1:8099/preview/voor-stellen.html && exit 0; sleep 1; done
echo "server of appium start niet"; tail -20 $T/*.log; exit 1
