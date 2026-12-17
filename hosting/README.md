# Deploy to MilesWeb shared hosting (`leadtroopers.live`)

## What the server supports (from your check)

| Feature | Status |
|---------|--------|
| PHP 8.2 | Yes |
| MySQL / MariaDB | Yes |
| Git / curl | Yes |
| Write to `~/leadtroopers.live` | Yes |
| Node / npm in terminal | No — build on your PC |
| MongoDB | No |
| Passenger (long-running Python) | No |

So we ship: **static React build + PHP `/api` + MySQL**.

## 1) Create MySQL database (MilesWeb panel)

Create a database + user, e.g. `leadtroopers` / user with full rights on that DB.

## 2) Build frontend on your PC

```bat
cd C:\xampp\htdocs\leadtroopers-new-website\frontend
copy .env.production.example .env.production
npm run build
```

## 3) Upload into `~/leadtroopers.live`

Upload **contents** of `frontend/build/` into `leadtroopers.live/`.

Then upload the PHP API:

- Copy folder `hosting/api/` → `leadtroopers.live/api/`
- Make sure `leadtroopers.live/.htaccess` is the one from the build (includes `/api` rewrite)

## 4) Configure PHP

On the server:

```bash
cd ~/leadtroopers.live/api
cp config.example.php config.local.php
nano config.local.php
```

Fill DB credentials, then generate admin password hash:

```bash
php -r "echo password_hash('YOUR_ADMIN_PASSWORD', PASSWORD_DEFAULT), PHP_EOL;"
```

Paste that into `admin_password_hash`.

Protect config:

```bash
chmod 600 ~/leadtroopers.live/api/config.local.php
```

## 5) Smoke test

```bash
curl -s https://leadtroopers.live/api/
curl -s https://leadtroopers.live/api/case-studies | head
curl -s -X POST https://leadtroopers.live/api/leads \
  -H 'Content-Type: application/json' \
  -d '{"name":"Test","email":"test@example.com","phone":"+919999999999","message":"hi"}'
```

Open `https://leadtroopers.live` and submit the contact form.

## Optional: one-shot pack folder

After `npm run build`, you can assemble a deploy folder locally:

```bat
cd C:\xampp\htdocs\leadtroopers-new-website
rmdir /s /q deploy-pack
mkdir deploy-pack
xcopy /e /i /y frontend\build\* deploy-pack\
xcopy /e /i /y hosting\api deploy-pack\api\
```

Then zip `deploy-pack` and upload/extract into `~/leadtroopers.live`.
