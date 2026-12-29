param(
  [switch]$Development,
  [switch]$LaunchOnly
)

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

$deviceLine = ($connected | Select-Object -First 1).Line
$deviceSerial = ($deviceLine -split '\s+')[0]
if ($LaunchOnly) {
  if ($Development) { throw 'Choose either -LaunchOnly or -Development.' }
  if (-not (& $adb -s $deviceSerial shell pm path com.hhectareapp | Select-String '^package:')) {
    throw 'Hhectare is not installed. Run .\run-android.ps1 -Development first.'
  }

  function Test-HhectareMetro {
    try {
      $status = Invoke-RestMethod -Uri 'http://127.0.0.1:8081/status' -TimeoutSec 2
      return ([string]$status).Trim() -eq 'packager-status:running'
    } catch { return $false }
  }

  if (-not (Test-HhectareMetro)) {
    $log = Join-Path $env:TEMP 'hhectare-metro'
    Write-Host "Starting Metro on port 8081. Logs: $log.log and $log.err"
    $metro = Start-Process -FilePath 'npm.cmd' -ArgumentList @('start','--','--host','127.0.0.1','--port','8081') -WorkingDirectory $appRoot -WindowStyle Hidden -RedirectStandardOutput "$log.log" -RedirectStandardError "$log.err" -PassThru
    for ($i = 0; $i -lt 60; $i++) {
      Start-Sleep -Seconds 1
      if ((Test-HhectareMetro) -or $metro.HasExited) { break }
    }
    if (-not (Test-HhectareMetro)) { throw "Metro did not start. Check $log.err and $log.log." }
  }
  & $adb -s $deviceSerial reverse tcp:8081 tcp:8081
  if ($LASTEXITCODE -ne 0) { throw 'Could not forward Metro port 8081. Reconnect the emulator.' }
  Write-Host "Metro is ready. Launching Hhectare on $deviceSerial."
  & $adb -s $deviceSerial shell am start -S -W -n com.hhectareapp/.MainActivity
  if ($LASTEXITCODE -ne 0) { throw 'Android could not start Hhectare.' }
  return
}

$deviceAbi = (& $adb -s $deviceSerial shell getprop ro.product.cpu.abi).Trim()
$supportedAbis = @('armeabi-v7a', 'arm64-v8a', 'x86', 'x86_64')
if ($deviceAbi -notin $supportedAbis) {
  throw "Unsupported Android CPU architecture '$deviceAbi' reported by $deviceSerial."
}

if ($Development) {
  # The debug variant loads JavaScript from Metro. USB devices need the
  # reverse tunnel, and Metro must remain running while the app is used.
  Write-Host 'Forwarding Metro port 8081 to the Android device...' -ForegroundColor Cyan
  & $adb -s $deviceSerial reverse tcp:8081 tcp:8081
  if ($LASTEXITCODE -ne 0) {
    Write-Warning 'Could not configure adb reverse. For a Wi-Fi device, set the computer LAN IP in Metro Developer Settings.'
  }

  Push-Location $appRoot
  try {
    Write-Host 'Development mode: keep Metro running while using the app.' -ForegroundColor DarkGray
    Write-Host 'Building and launching HhectareApp debug build...' -ForegroundColor Green
    npm run android -- --active-arch-only --deviceId $deviceSerial
    if ($LASTEXITCODE -ne 0) { throw 'Android debug launch failed. Check the Gradle or Metro error above.' }
  }
  finally {
    Pop-Location
  }
  return
}

$gradle = Join-Path $appRoot 'android\gradlew.bat'
$releaseApk = Join-Path $appRoot 'android\app\build\outputs\apk\release\app-release.apk'
Write-Host "Building the standalone Android APK for $deviceAbi (JavaScript is bundled; Metro is not needed)..." -ForegroundColor Green
Push-Location (Join-Path $appRoot 'android')
try {
  & $gradle assembleRelease "-PreactNativeArchitectures=$deviceAbi"
  if ($LASTEXITCODE -ne 0) { throw 'Release APK build failed. Check the first Gradle error above.' }
}
finally {
  Pop-Location
}

if (-not (Test-Path -LiteralPath $releaseApk)) {
  throw "Release APK was not created at $releaseApk."
}

Write-Host "Installing standalone app on $deviceSerial..." -ForegroundColor Cyan
& $adb -s $deviceSerial install -r $releaseApk
if ($LASTEXITCODE -ne 0) { throw 'APK installation failed. Unlock the device and check that USB debugging is authorized.' }

& $adb -s $deviceSerial shell am force-stop com.hhectareapp
& $adb -s $deviceSerial shell monkey -p com.hhectareapp 1
if ($LASTEXITCODE -ne 0) { throw 'APK installed, but Android could not launch HhectareApp.' }

Write-Host 'Standalone HhectareApp is installed. Metro is not required. Keep run-backend.ps1 open for API data.' -ForegroundColor Green
Write-Host "APK: $releaseApk" -ForegroundColor DarkGray
