# First-time dependency setup for the existing Hhectare project.
# Run this from any PowerShell location; it does not scaffold or overwrite app code.
$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$backendRoot = Join-Path $root 'backend'
$appRoot = Join-Path $root 'HhectareApp'
$backendPython = Join-Path $backendRoot 'venv\Scripts\python.exe'

$nodeCommand = Get-Command node -ErrorAction SilentlyContinue
if (-not $nodeCommand) {
  throw 'Node.js is missing. Install Node.js 22.11 or newer, reopen PowerShell, and rerun setup.ps1.'
}
$nodeVersionText = (& node -p 'process.versions.node').Trim()
if ([version]$nodeVersionText -lt [version]'22.11.0') {
  throw "Node.js $nodeVersionText found. HhectareApp needs Node.js 22.11 or newer."
}

$pythonLauncher = Get-Command py -ErrorAction SilentlyContinue
if (-not $pythonLauncher) {
  throw 'Python launcher (py) is missing. Install Python 3.12 or newer and enable the Python launcher, then rerun setup.ps1.'
}
$pythonVersionText = (& py -3 -c 'import sys; print("%d.%d.%d" % sys.version_info[:3])').Trim()
if ($LASTEXITCODE -ne 0) {
  throw 'Python 3 could not be started. Install Python 3.12 or newer and rerun setup.ps1.'
}
if ([version]$pythonVersionText -lt [version]'3.12.0') {
  throw "Python $pythonVersionText found. Install Python 3.12 or newer, then rerun setup.ps1."
}

if (-not (Test-Path -LiteralPath $backendPython)) {
  Write-Host 'Creating backend Python environment...' -ForegroundColor Cyan
  Push-Location $backendRoot
  try { & py -3 -m venv venv }
  finally { Pop-Location }
  if ($LASTEXITCODE -ne 0) { throw 'Could not create backend\venv.' }
}

Write-Host 'Installing Django backend packages...' -ForegroundColor Cyan
& $backendPython -m pip install -r (Join-Path $backendRoot 'requirements.txt')
if ($LASTEXITCODE -ne 0) {
  throw 'Backend dependency install failed. If backend\venv was copied from another computer, delete that venv folder and rerun setup.ps1.'
}

Write-Host 'Installing React Native frontend packages...' -ForegroundColor Cyan
Push-Location $appRoot
try { npm ci }
finally { Pop-Location }
if ($LASTEXITCODE -ne 0) { throw 'Frontend dependency install failed.' }

Write-Host 'Applying Django database migrations...' -ForegroundColor Cyan
Push-Location $backendRoot
try { & $backendPython manage.py migrate }
finally { Pop-Location }
if ($LASTEXITCODE -ne 0) { throw 'Django migrations failed.' }

Write-Host 'Setup complete. Start the backend with .\run-backend.ps1 and the Android app with .\run-android.ps1.' -ForegroundColor Green
