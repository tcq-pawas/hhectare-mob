$ErrorActionPreference = 'Stop'
$appRoot = Join-Path $PSScriptRoot 'HhectareApp'

$sdkCandidates = @(
  $env:ANDROID_HOME,
  $env:ANDROID_SDK_ROOT,
  (Join-Path $env:LOCALAPPDATA 'Android\Sdk'),
  (Join-Path $env:USERPROFILE 'AppData\Local\Android\Sdk')
) | Where-Object { $_ } | Select-Object -Unique
$sdk = $sdkCandidates | Where-Object { Test-Path (Join-Path $_ 'platform-tools\adb.exe') } | Select-Object -First 1
if (-not $sdk) {
  throw 'Android SDK not found. Install Android Studio + Android SDK, then set ANDROID_HOME to your SDK folder (usually %LOCALAPPDATA%\Android\Sdk).'
}

$javaCandidates = @(
  $env:JAVA_HOME,
  (Join-Path $env:ProgramFiles 'Android\Android Studio\jbr')
) | Where-Object { $_ } | Select-Object -Unique
$java = $javaCandidates | Where-Object { Test-Path (Join-Path $_ 'bin\java.exe') } | Select-Object -First 1
if (-not $java) {
  throw 'Java was not found. Install Android Studio (which includes Java) or set JAVA_HOME to your JDK folder.'
}

if (-not (Test-Path (Join-Path $appRoot 'node_modules'))) {
  throw "Frontend dependencies are missing. Run 'npm install' from $appRoot first."
}

$env:ANDROID_HOME = $sdk
$env:ANDROID_SDK_ROOT = $sdk
$env:JAVA_HOME = $java
$env:Path = "$java\bin;$sdk\platform-tools;$sdk\emulator;$env:Path"

$adb = Join-Path $sdk 'platform-tools\adb.exe'
$emulator = Join-Path $sdk 'emulator\emulator.exe'
$devices = & $adb devices
$connected = $devices | Select-String '^\S+\s+device(?:\s|$)'

if (-not $connected -and (Test-Path -LiteralPath $emulator)) {
  $avds = @(& $emulator -list-avds | Where-Object { $_.Trim() })
  if ($avds.Count -eq 1) {
    $avd = $avds[0].Trim()
    Write-Host "No device is connected. Starting emulator '$avd'..." -ForegroundColor Yellow
    Start-Process -FilePath $emulator -ArgumentList @('-avd', $avd) | Out-Null
  }
  elseif ($avds.Count -gt 1) {
    Write-Host 'Choose an emulator in Android Studio > Device Manager, then run this script again:' -ForegroundColor Yellow
    $avds | ForEach-Object { Write-Host "  $_" }
    exit 1
  }
}

if (-not $connected) {
  Write-Host 'Waiting for the Android device to finish starting (up to 3 minutes)...' -ForegroundColor Yellow
  for ($attempt = 0; $attempt -lt 60; $attempt++) {
    Start-Sleep -Seconds 3
    $devices = & $adb devices
    $connected = $devices | Select-String '^\S+\s+device(?:\s|$)'
    if ($connected) { break }
  }
}

if (-not $connected) {
  throw 'No Android emulator/device became available. Start one in Android Studio > Device Manager and rerun this command.'
}

Push-Location $appRoot
try {
  Write-Host 'Building and launching HhectareApp on Android...' -ForegroundColor Green
  npm run android -- --active-arch-only
  if ($LASTEXITCODE -ne 0) { throw 'Android launch failed. Check the first Gradle/Metro error above.' }
}
finally {
  Pop-Location
}
