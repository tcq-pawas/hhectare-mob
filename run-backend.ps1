$ErrorActionPreference = 'Stop'
$backendRoot = Join-Path $PSScriptRoot 'backend'
$python = Join-Path $backendRoot 'venv\Scripts\python.exe'

if (-not (Test-Path -LiteralPath $python)) {
  throw "Backend Python environment not found at $python. Create it with: py -m venv backend\venv; backend\venv\Scripts\python.exe -m pip install -r backend\requirements.txt"
}

Push-Location $backendRoot
try {
  & $python manage.py migrate --settings=config.local_server
  if ($LASTEXITCODE -ne 0) { throw 'Django migrations failed.' }

  Write-Host 'Django API: http://127.0.0.1:8000/api/mobile/v1/health/' -ForegroundColor Green
  Write-Host 'Keep this terminal open while using the app.' -ForegroundColor DarkGray
  & $python manage.py runserver 0.0.0.0:8000 --settings=config.local_server
  if ($LASTEXITCODE -ne 0) { throw 'Django server stopped with an error.' }
}
finally {
  Pop-Location
}
