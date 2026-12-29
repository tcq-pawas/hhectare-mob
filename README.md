# Hhectare

Hhectare is a React Native (TypeScript) mobile app backed by a Django REST API.

## Run locally

For a new Windows computer, follow [Quick start](docs/QUICKSTART.md). It explains how to clone this repository, install its dependencies, launch Android, and connect the app to Metro and the Django API. For extra troubleshooting, see [Full setup guide](docs/SETUP_DETAILED.md).

Run these commands from the repository folder in two separate PowerShell windows:

```powershell
.\setup.ps1           # first time only: install dependencies and create the database
.\run-backend.ps1     # window 1: Django API on port 8000
.\run-android.ps1     # window 2: Metro on port 8081 and the Android app
```

Keep both run windows open while using the app. The Android emulator reaches the computer through `10.0.2.2`; the app's API address is in `HhectareApp/src/constants/config.ts`. For API routes, authentication, database changes, OTP integration, and property data, see [Backend and API guide](docs/BACKEND_GUIDE.md).

## Project map

- `HhectareApp/` — React Native mobile app
- `backend/` — Django project, REST API, migrations, and local SQLite database
- `docs/` — setup and backend guides
- `run-backend.ps1`, `run-android.ps1`, `setup.ps1` — Windows development helpers
