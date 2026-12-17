#!/usr/bin/env bash
# Run on MilesWeb terminal after you push to main.
# First-time setup is in hosting/GIT-DEPLOY.md

set -euo pipefail

REPO_DIR="${HOME}/deploys/leadtroopers-new-website"
WEB_DIR="${HOME}/leadtroopers.live"

if [[ ! -d "$REPO_DIR/.git" ]]; then
  echo "Repo missing. First run:"
  echo "  mkdir -p ~/deploys"
  echo "  git clone https://github.com/princekchaurasiya/leadtroopers-new-website.git ~/deploys/leadtroopers-new-website"
  exit 1
fi

cd "$REPO_DIR"
echo "==> git pull origin main"
git fetch origin main
git checkout main
git pull --ff-only origin main

if [[ ! -d "$REPO_DIR/site" ]]; then
  echo "ERROR: site/ folder not found on main. Build+commit site/ from your PC first."
  exit 1
fi

mkdir -p "$WEB_DIR"

# Preserve server config across sync
CONFIG_SRC="$WEB_DIR/api/config.local.php"
CONFIG_TMP=""
if [[ -f "$CONFIG_SRC" ]]; then
  CONFIG_TMP="$(mktemp)"
  cp "$CONFIG_SRC" "$CONFIG_TMP"
  echo "==> Kept existing api/config.local.php"
fi

echo "==> Sync site/ -> $WEB_DIR"
rsync -a --delete \
  --exclude 'api/config.local.php' \
  "$REPO_DIR/site/" "$WEB_DIR/"

if [[ -n "$CONFIG_TMP" && -f "$CONFIG_TMP" ]]; then
  mkdir -p "$WEB_DIR/api"
  cp "$CONFIG_TMP" "$CONFIG_SRC"
  rm -f "$CONFIG_TMP"
  chmod 600 "$CONFIG_SRC" || true
fi

echo "==> Smoke check"
curl -sS "https://leadtroopers.live/api/" || true
echo
echo "Done. Open https://leadtroopers.live"
