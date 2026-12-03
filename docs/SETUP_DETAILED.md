# Hhectare: detailed setup on a new computer

Project mein do separate processes hain: React Native frontend (mobile app) aur Django backend (API + database). Android app ko backend data dene ke liye dono chalne chahiye.

## Requirements

- Windows 10/11 and PowerShell
- Node.js 22.11 or newer (`HhectareApp/package.json` ka engine requirement)
- Python 3.12 or newer recommended
- Android Studio with Android SDK, Platform Tools (`adb`), emulator, and Android Studio JDK
- Git (agar repository clone kar rahe hain)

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

Script Android Studio JDK/SDK locate karta hai, Metro start karta hai, app build/install karta hai. Device connected na ho aur sirf ek AVD configured ho to script use start karne ki koshish karega. Pehli Android build mein Gradle aur SDK components download hone ki wajah se waqt lag sakta hai.

`run-android.ps1` issue de to SDK Manager mein SDK Platform, Build Tools, Platform Tools aur ek emulator image install karein; phir Android Studio Device Manager se emulator start karke command dobara chalayein. Android Studio ka JDK use karein. App mein native dependency badalne ke baad Fast Refresh nahi, `run-android.ps1` se full rebuild zaroor karein.

## Backend ko frontend se connect karna

API URL yahan hai: `HhectareApp/src/constants/config.ts`.

| Target | API host |
|---|---|
| Android emulator | `http://10.0.2.2:8000/api/mobile/v1` |
| iOS simulator | `http://127.0.0.1:8000/api/mobile/v1` |
| Physical phone | `http://<computer-LAN-IP>:8000/api/mobile/v1` |

Django server `0.0.0.0:8000` par listen karta hai. Physical phone ke liye computer aur phone same Wi-Fi par hone chahiye; Windows Firewall mein private network par port 8000 allow karein. Server/production ke liye HTTP ke badle HTTPS aur production-grade WSGI/ASGI server configure karein.

## Common issues

- **No Android device is connected:** Android Studio Device Manager se emulator start karein; `adb devices` mein state `device` honi chahiye.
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
