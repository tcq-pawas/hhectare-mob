# Hhectare: detailed setup on a new computer

Project mein do separate processes hain: React Native frontend (mobile app) aur Django backend (API + database). Android app ko backend data dene ke liye dono chalne chahiye.

## Requirements

- Windows 10/11 and PowerShell
- Node.js 22.11 or newer (`HhectareApp/package.json` ka engine requirement)
- Python 3.12 or newer recommended
- Android Studio with Android SDK Platform 37, Build-Tools 37, Platform Tools (`adb`), NDK 27.1.12297006, CMake 3.31.6, an emulator, and the bundled JDK
- Git (agar repository clone kar rahe hain)

## Clone the repository

Use the repository URL provided by your project owner. Clone it, then enter the folder that contains `setup.ps1`:

```powershell
git clone <repository-url> Hhectare
cd Hhectare
```

The exact folder name after cloning can be changed, but run all project scripts from the folder containing `setup.ps1`.

Project transfer/clone karte waqt `node_modules`, `venv`, `backend/venv`, `backend/db.sqlite3`, aur `android/.gradle` ko copy karna zaroori nahi. Dependencies target computer par dobara install hongi. Agar old Python `venv` folder project ke saath copy hua hai, use remove karke `setup.ps1` chalayein:

```powershell
Remove-Item .\backend\venv -Recurse -Force
```

## First-time install

PowerShell ko project root (`Mobapp`) mein khol kar:

```powershell
Set-ExecutionPolicy -Scope Process Bypass
.\setup.ps1
```

Script existing folders scaffold ya overwrite nahi karta. Ye backend virtual environment banata hai, `backend/requirements.txt` install karta hai, frontend lockfile se `npm ci` chalata hai, aur Django migrations apply karta hai.

## Run the backend

Terminal 1, project root se:

```powershell
.\run-backend.ps1
```

Script migrations apply karke Django ko `0.0.0.0:8000` par start karta hai. Expected check:

```text
http://127.0.0.1:8000/api/mobile/v1/health/
```

Swagger API docs: <http://127.0.0.1:8000/api/docs/>. Is terminal ko chalne dein.

## Run the React Native frontend

1. Android Studio → **Device Manager** mein emulator banayein/start karein. Ya USB debugging on karke Android phone connect karein.
2. Terminal 2 mein project root se:

   ```powershell
   .\run-android.ps1
   ```

Script Android Studio JDK/SDK locate karta hai, JavaScript bundle ke saath standalone release APK build/install karta hai, aur app kholta hai. Is default app ko Metro chalu rakhne ki zaroorat nahi. Device connected na ho aur sirf ek AVD configured ho to script use start karne ki koshish karega. Pehli Android build mein Gradle aur SDK components download hone ki wajah se waqt lag sakta hai.

JavaScript hot reload ke saath development build chahiye to `.\run-android.ps1 -Development` chalayein. Is mode mein Metro terminal khula rakhna zaroori hai.

`run-android.ps1` issue de to Android Studio SDK Manager mein Android SDK Platform 37, Build-Tools 37, Platform-Tools, NDK 27.1.12297006, CMake 3.31.6, aur ek emulator image install karein; phir Device Manager se emulator start karke command dobara chalayein. Android Studio ka bundled JDK use karein. `-Development` mode USB device ke liye Metro port `8081` ka ADB reverse configure karta hai. App mein native dependency badalne ke baad Fast Refresh nahi, `run-android.ps1` se full rebuild zaroor karein.

### “Unable to load script” red screen

Iska matlab development/debug app ko React Native JavaScript bundle nahi mila. Debug app bundle Metro development server (`8081`) se leti hai; Django backend (`8000`) se nahi. Default standalone release APK bundle app ke andar rakhta hai aur Metro par depend nahi karta. Standalone app install karne ke liye project root se `.\run-android.ps1` chalayein. Neeche ke Metro steps sirf `-Development` mode ke liye hain.

1. Development mode mein project root se `run-android.ps1 -Development` dobara chala kar terminal khula rakhein.
2. Metro error dikhaye ya app ab bhi connect na ho to `HhectareApp` folder mein alag terminal se `npm start -- --reset-cache` chalayein.
3. Phone USB se connected ho to project root ke terminal mein `adb devices` check karein. `device` state ke baad `adb reverse tcp:8081 tcp:8081` chalayein. `run-android.ps1 -Development` ye forwarding launch ke samay khud configure karta hai.
4. Phone par USB debugging enable aur computer authorization accept honi chahiye. Wi-Fi debugging mein phone aur computer same network par rakhein, Developer Settings mein **Debug server host & port for device** ko `<computer-LAN-IP>:8081` set karein, aur firewall mein `8081` allow karein.
5. App mein Developer Menu khol kar **Reload** karein. Android emulator ke liye `10.0.2.2` host route hai; physical device ke liye USB reverse ya LAN IP chahiye.

`src/constants/config.ts` ka `API_BASE` Django API (`8000`) ke liye hai. Us address ko sahi karna bundle error ko fix nahi karta. Default `run-android.ps1` standalone release build install karta hai, jiska bundle app ke andar hota hai; Metro ki zaroorat nahi hoti.

## Backend ko frontend se connect karna

API URL yahan hai: `HhectareApp/src/constants/config.ts`.

| Target | API host |
|---|---|
| Android emulator | `http://10.0.2.2:8000/api/mobile/v1` |
| iOS simulator | `http://127.0.0.1:8000/api/mobile/v1` |
| Physical phone by USB reverse | `http://127.0.0.1:8000/api/mobile/v1` |
| Physical phone by Wi-Fi | `http://<computer-LAN-IP>:8000/api/mobile/v1` |

Django server `0.0.0.0:8000` par listen karta hai. For USB, run `adb reverse tcp:8000 tcp:8000`, set the API address to `127.0.0.1`, and set the allowed domain in `HhectareApp/android/app/src/main/res/xml/network_security_config.xml` to `127.0.0.1`. For Wi-Fi, computer and phone must share the same network. Set `API_BASE` in `HhectareApp/src/constants/config.ts` to the computer's LAN IP and replace `10.0.2.2` with that same IP in the network security config; rebuild and reinstall the app. Android allows HTTP only to the configured API host and X-Realtors media domain; other hosts remain HTTPS-only. Allow port 8000 in Windows Firewall. Metro's Developer Menu host and port 8081 are needed only in `-Development` mode. Django automatically allows private IPv4 addresses on the computer; if you explicitly set `DJANGO_ALLOWED_HOSTS`, include the LAN IP in that value as well.

The simplest option for development is the Android emulator, which already matches the checked-in API URL. For production, use HTTPS and a production-grade WSGI/ASGI server.

## Common issues

- **No Android device is connected:** Android Studio Device Manager se emulator start karein; `adb devices` mein state `device` honi chahiye.
- **“Unable to load script”:** Standalone app ke liye project root se `run-android.ps1` chalayein. Sirf `-Development` mode mein Metro chalu rakhein aur USB phone ke liye `adb reverse tcp:8081 tcp:8081` karein. Ye Django API connectivity se alag hai.
- **API unreachable / offline:** Backend terminal chal raha hai ya nahi check karein. Emulator host `10.0.2.2` hona chahiye. Phone par LAN IP aur firewall check karein.
- **Package/module missing after adding native library:** app ko native build ke saath dobara install karein: `run-android.ps1`.
- **Frontend dependency errors:** `HhectareApp` mein `npm ci` chalayein.
- **Copied Python venv invalid:** `backend/venv` remove karke `setup.ps1` dobara chalayein.
- **Database empty:** ye expected hai jab tak seller listing create na kare. Seller account se app mein listing add karein; details ke liye [backend guide](BACKEND_GUIDE.md) dekhein.

## Test and type-check

```powershell
cd HhectareApp
npx tsc --noEmit
npm test -- --runInBand
```
