#!/usr/bin/env bash
# Paste this whole file into MilesWeb Terminal (or run: bash server-check.sh)
# Copy the FULL output and send it back so we can match the deploy to your plan.

set -e
echo "========== LEAD TROOPERS — SHARED HOSTING CHECK =========="
echo "Date: $(date)"
echo

echo "----- Who / where -----"
whoami || true
pwd
echo "HOME=${HOME:-}"
hostname || true
echo

echo "----- OS -----"
uname -a || true
cat /etc/os-release 2>/dev/null | head -n 12 || true
echo

echo "----- Disk / limits (may be blocked on shared) -----"
df -h . 2>/dev/null || true
ulimit -a 2>/dev/null | head -n 30 || true
echo

echo "----- Shell tools -----"
command -v bash; command -v git; command -v curl; command -v wget; command -v unzip; command -v tar
echo

echo "----- Web / Apache / LiteSpeed hints -----"
command -v httpd || true
command -v apachectl || true
command -v lshttpd || true
httpd -v 2>/dev/null || apachectl -v 2>/dev/null || true
echo "DOCUMENT roots nearby:"
ls -la ~/ 2>/dev/null | head -n 40 || true
ls -la ~/public_html 2>/dev/null | head -n 20 || true
ls -la ~/leadtroopers.live 2>/dev/null | head -n 20 || true
ls -la ~/domains 2>/dev/null | head -n 20 || true
echo

echo "----- PHP -----"
command -v php || true
php -v 2>/dev/null | head -n 3 || true
php -m 2>/dev/null | head -n 40 || true
echo

echo "----- Node.js (CloudLinux selector / nvm) -----"
command -v node || true
command -v npm || true
command -v npx || true
command -v yarn || true
node -v 2>/dev/null || true
npm -v 2>/dev/null || true
ls -la ~/.nvm 2>/dev/null | head -n 10 || true
ls -la ~/nodevenv 2>/dev/null | head -n 20 || true
echo

echo "----- Python -----"
command -v python3 || true
command -v python || true
command -v pip3 || true
command -v pip || true
python3 --version 2>/dev/null || true
python --version 2>/dev/null || true
ls -la ~/virtualenv 2>/dev/null | head -n 20 || true
echo

echo "----- Passenger / long-running apps -----"
command -v passenger || true
command -v passenger-config || true
passenger -v 2>/dev/null || true
echo

echo "----- Databases (local) -----"
command -v mysql || true
command -v mongo || true
command -v mongosh || true
mysql --version 2>/dev/null || true
echo "Listening ports (may be blocked):"
(ss -lntp 2>/dev/null || netstat -lntp 2>/dev/null || true) | head -n 40
echo

echo "----- Git -----"
git --version 2>/dev/null || true
git config --global --list 2>/dev/null | head -n 20 || true
echo

echo "----- .htaccess allowed? (write test in current dir) -----"
touch .htaccess_write_test 2>/dev/null && echo "WRITE_OK" && rm -f .htaccess_write_test || echo "WRITE_FAIL"
echo

echo "========== END — paste everything above back in chat =========="
