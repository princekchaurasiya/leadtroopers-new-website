# Build React app and assemble ./site for MilesWeb (main branch only).
# Run from repo root:
#   powershell -ExecutionPolicy Bypass -File scripts\prepare-site.ps1

$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root

Write-Host "==> Building frontend..."
Set-Location "$Root\frontend"

if (-not (Test-Path ".env.production")) {
  Copy-Item ".env.production.example" ".env.production"
  Write-Host "Created frontend/.env.production from example"
}

npm run build
if ($LASTEXITCODE -ne 0) { throw "npm run build failed" }

$Site = Join-Path $Root "site"
Write-Host "==> Assembling $Site ..."

# Keep server-only config if it already exists locally under site/
$configBackup = $null
$configPath = Join-Path $Site "api\config.local.php"
if (Test-Path $configPath) {
  $configBackup = Get-Content $configPath -Raw
}

if (Test-Path $Site) {
  Remove-Item $Site -Recurse -Force
}
New-Item -ItemType Directory -Path $Site | Out-Null

Copy-Item -Path (Join-Path $Root "frontend\build\*") -Destination $Site -Recurse -Force
Copy-Item -Path (Join-Path $Root "hosting\api") -Destination (Join-Path $Site "api") -Recurse -Force

# Never ship example secrets as live config
$exampleLocal = Join-Path $Site "api\config.local.php"
if (Test-Path $exampleLocal) { Remove-Item $exampleLocal -Force }

if ($null -ne $configBackup) {
  Set-Content -Path $configPath -Value $configBackup -NoNewline
  Write-Host "Restored site/api/config.local.php (local only — still gitignored)"
}

# Marker so server can confirm sync
$stamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
Set-Content -Path (Join-Path $Site "DEPLOY.txt") -Value "Built $stamp for leadtroopers.live (main)"

Write-Host ""
Write-Host "Done. Next:"
Write-Host "  git add site"
Write-Host "  git commit -m `"Build site for shared hosting`""
Write-Host "  git push origin main"
Write-Host ""
Write-Host "On server:"
Write-Host "  cd ~/deploys/leadtroopers-new-website && git pull origin main"
Write-Host "  rsync -a --delete --exclude 'api/config.local.php' site/ ~/leadtroopers.live/"
