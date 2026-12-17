# Git-only deploy (main branch only)

No extra branches. Flow:

```
PC: build → commit site/ on main → push
Server: git pull main → rsync site/ → ~/leadtroopers.live
```

Why `site/`? Server has **no Node**, so we commit the built website on `main` and only sync that folder to the domain root.

## One-time — PC

```bat
cd C:\xampp\htdocs\leadtroopers-new-website
powershell -ExecutionPolicy Bypass -File scripts\prepare-site.ps1
git add -A
git status
git commit -m "Prepare shared hosting site on main"
git push origin main
```

## One-time — MilesWeb terminal

```bash
mkdir -p ~/deploys
git clone https://github.com/princekchaurasiya/leadtroopers-new-website.git ~/deploys/leadtroopers-new-website

# MySQL: create DB in panel, then:
cd ~/deploys/leadtroopers-new-website
cp hosting/api/config.example.php ~/leadtroopers.live/api/config.local.php 2>/dev/null || true
# After first sync, edit:
#   nano ~/leadtroopers.live/api/config.local.php

# Install pull helper
cp scripts/server-pull.sh ~/bin-server-pull-leadtroopers.sh 2>/dev/null || cp scripts/server-pull.sh ~/server-pull-leadtroopers.sh
chmod +x ~/server-pull-leadtroopers.sh ~/deploys/leadtroopers-new-website/scripts/server-pull.sh
```

Create MySQL DB in MilesWeb, then:

```bash
mkdir -p ~/leadtroopers.live/api
cp ~/deploys/leadtroopers-new-website/hosting/api/config.example.php ~/leadtroopers.live/api/config.local.php
nano ~/leadtroopers.live/api/config.local.php
php -r "echo password_hash('YOUR_PASSWORD', PASSWORD_DEFAULT), PHP_EOL;"
# paste into admin_password_hash
chmod 600 ~/leadtroopers.live/api/config.local.php
```

## Every update

**PC**

```bat
cd C:\xampp\htdocs\leadtroopers-new-website
powershell -ExecutionPolicy Bypass -File scripts\prepare-site.ps1
git add site
git commit -m "Update production site"
git push origin main
```

**Server**

```bash
bash ~/deploys/leadtroopers-new-website/scripts/server-pull.sh
```

Or manually:

```bash
cd ~/deploys/leadtroopers-new-website
git pull origin main
rsync -a --delete --exclude 'api/config.local.php' site/ ~/leadtroopers.live/
```

## Softaculous “GitHub” app

You can still connect GitHub to pull `main` into `~/deploys/...`.  
Do **not** point the domain document root at the full repo — keep `leadtroopers.live` as the synced `site/` output only.

## Emails / Git identity

Local commit email does not need to match MilesWeb.  
One GitHub account stays linked; you only `push` / `pull` `main`.
