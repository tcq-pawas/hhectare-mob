# Hhectare: short setup guide

Ye steps ek naye **Windows** computer ke liye hain.

## Pehli baar setup

1. Git se project clone karein ya poora project folder copy karein.
2. Install karein: Node.js **22.11+**, Python **3.12+**, Android Studio, aur Android Studio ke Android SDK/Platform Tools/Emulator. Android Studio ke saath aane wala JDK use karein.
3. Project ke root folder mein PowerShell khol kar chalayein:

   ```powershell
   Set-ExecutionPolicy -Scope Process Bypass
   .\setup.ps1
   ```

4. Android Studio → **Device Manager** se emulator start karein.
5. Pehle PowerShell terminal mein:

   ```powershell
   .\run-backend.ps1
   ```

6. Doosre terminal mein:

   ```powershell
   .\run-android.ps1
   ```

Backend aur Metro terminal khule rakhein. Backend check: <http://127.0.0.1:8000/api/mobile/v1/health/>.

## Agli baar

Setup dobara nahi karna. Emulator start karke dono terminals mein `run-backend.ps1` aur `run-android.ps1` chalayein.

## Physical phone

Phone aur computer ek hi Wi-Fi par hon. `HhectareApp/src/constants/config.ts` mein `10.0.2.2` ko computer ke LAN IP se badlein, jaise `http://192.168.1.10:8000/api/mobile/v1`. Windows Firewall mein private network ke liye port **8000** allow karein. Emulator ke liye `10.0.2.2` hi rakhein.

## iOS

iOS build ke liye macOS, Xcode aur CocoaPods chahiye. `HhectareApp` mein `npm install`, phir `cd ios; pod install`, Metro ke liye `npm start`, aur doosre terminal mein `npm run ios` chalayein. iOS simulator ke liye API host `http://127.0.0.1:8000/api/mobile/v1` rakhein; physical iPhone ke liye computer ka LAN IP use karein.

Detailed troubleshooting aur file map ke liye [full setup guide](SETUP_DETAILED.md) dekhein.
