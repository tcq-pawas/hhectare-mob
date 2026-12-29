# Hhectare: clone, connect, and run on Android

This guide is for a new Windows computer pulling the project from Git. The first setup takes longer because Android Studio and Gradle download the Android build tools.

## 1. Install the required tools

Install these before cloning:

- **Git for Windows**
- **Node.js 22.11 or newer**
- **Python 3.12 or newer**, with the Python launcher (`py`)
- **Android Studio**, including Android SDK, Platform Tools, an Android emulator, and the Android Studio bundled JDK

In Android Studio, open **More Actions → SDK Manager**. Install Android SDK Platform 37, Android SDK Build-Tools 37, Android SDK Platform-Tools, NDK 27.1.12297006, and CMake 3.31.6. These versions match the project’s Android Gradle configuration.

## 2. Clone the project

Open PowerShell and replace the example URL with the repository’s Git URL:

```powershell
git clone <repository-url> Hhectare
cd Hhectare
```

Run the commands below from the cloned `Hhectare` folder. It contains `setup.ps1`, `run-backend.ps1`, and `run-android.ps1`.

## 3. Install project dependencies once

```powershell
Set-ExecutionPolicy -Scope Process Bypass
.\setup.ps1
```

This creates a Python virtual environment, installs the Python and JavaScript packages, and creates the local database. It does not require an existing database or copied `node_modules` folder.

## 4. Start the Android emulator

In Android Studio, open **Device Manager**, create a phone emulator if needed, then press its **Play** button. Wait until the Android home screen appears. Confirm PowerShell can see it:

```powershell
adb devices
```

The emulator must show state `device`. If `adb` is not found, reopen PowerShell after Android Studio setup or add the Android SDK `platform-tools` folder to `PATH`.

## 5. Start the backend and app

Open a PowerShell window in the cloned `Hhectare` project folder.

**Window 1 — Django API and database:**

```powershell
.\run-backend.ps1
```

Check that this address returns `{"status":"ok"}`: <http://127.0.0.1:8000/api/mobile/v1/health/>. Keep the window open.

**Android app:**

```powershell
.\run-android.ps1
```

By default this builds and installs a standalone Android release APK with its JavaScript bundle inside it. Metro is not needed to open or use this build. Keep the backend window open for API data. The first Android build may take several minutes.

For JavaScript hot reload while developing, run `.\run-android.ps1 -Development` instead. That debug build needs Metro on port `8081`; keep its terminal open while using the app.

## How the app connects

There are two separate connections. Both processes must be running for the complete app experience:

| Connection | What it provides | Address for the Android emulator |
|---|---|---|
| App → Metro | JavaScript bundle used only by the development build | Port `8081`; use `run-android.ps1 -Development` |
| App → Django | Listings, accounts, saved properties, and enquiries | `http://10.0.2.2:8000/api/mobile/v1`; already set in `HhectareApp/src/constants/config.ts` |

`10.0.2.2` is Android Emulator’s route to the computer. It is correct for the emulator and should not be replaced with `localhost` there. Metro is not Django: a working API health check does not prove the JavaScript bundle connection works. The default standalone build bundles JavaScript in the APK and skips Metro entirely.

## Use a physical Android phone instead

### USB connection

1. Enable **Developer options** and **USB debugging** on the phone. Connect it by USB and accept the computer authorization prompt.
2. From the project folder, confirm `adb devices` shows the phone as `device`.
3. Forward both development connections:

   ```powershell
   adb reverse tcp:8081 tcp:8081
   adb reverse tcp:8000 tcp:8000
   ```

4. In `HhectareApp/src/constants/config.ts`, set `API_BASE` to `http://127.0.0.1:8000/api/mobile/v1` and change the allowed domain in `HhectareApp/android/app/src/main/res/xml/network_security_config.xml` to `127.0.0.1`.
5. Start `run-backend.ps1` and `run-android.ps1` as above. The default standalone APK does not need Metro forwarding.

### Wi-Fi connection

Connect the computer and phone to the same trusted Wi-Fi network. Run `ipconfig` on the computer and note its IPv4 address (for example, `192.168.1.10`). Then:

1. Set `API_BASE` in `HhectareApp/src/constants/config.ts` to `http://<computer-ip>:8000/api/mobile/v1`.
2. In `HhectareApp/android/app/src/main/res/xml/network_security_config.xml`, replace `10.0.2.2` with the same computer IP. HTTP is allowed only to that API host and X-Realtors media domain; other hosts remain HTTPS-only.
3. The default standalone APK does not need a Metro host. Set the API URL to `<computer-ip>:8000` as in step 1, then rebuild/reinstall it.
4. Allow private-network access to port `8000` in Windows Firewall if prompted. If using `-Development`, also allow port `8081` and set **Debug server host & port for device** to `<computer-ip>:8081`.
5. Run `run-backend.ps1`. In development mode, Django now adds the computer’s private IPv4 addresses to its allowed hosts automatically. If you set `DJANGO_ALLOWED_HOSTS` yourself, include the computer’s LAN IP there too. Replace the example IP in the API, network security, and Metro settings with the computer’s actual IPv4 address.

## If “Unable to load script” appears

That message means a development/debug app is installed and cannot download its JavaScript bundle from Metro on port `8081`. It is separate from the Django API on port `8000`. Install the standalone build from the project root:

```powershell
.\run-android.ps1
```

This APK contains the JavaScript bundle and does not need Metro. Use the steps below only when intentionally running development mode.

1. Confirm the Metro terminal is still running. If Metro is unresponsive, stop its current process with `Ctrl+C`, then in a new PowerShell window run:

   ```powershell
   cd HhectareApp
   npm start -- --reset-cache --host 0.0.0.0
   ```

2. For a USB-connected phone, in another window from the project folder run `adb reverse tcp:8081 tcp:8081`. For Wi-Fi, confirm the Developer Menu host is `<computer-ip>:8081`.
3. Open the app’s Developer Menu and choose **Reload**. If needed, rerun `run-android.ps1` to reinstall the debug app.

In development mode, do not close the Metro window while using the debug app. The default standalone build packages the bundle inside the app and does not need Metro.

## Next time

Skip cloning and setup. Start the emulator, run `run-backend.ps1` to enable API data, then run `run-android.ps1` to install/open the standalone app. Metro is needed only for `run-android.ps1 -Development`.

For iOS, detailed backend information, and additional troubleshooting, see [the detailed setup guide](SETUP_DETAILED.md) and [the backend guide](BACKEND_GUIDE.md).
