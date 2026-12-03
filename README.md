# Hhectare

Hhectare is a React Native (TypeScript) mobile app backed by a Django REST API.

## Run locally

For a new Windows computer, see [Quick start](docs/QUICKSTART.md). For detailed installation and device/network setup, see [Full setup guide](docs/SETUP_DETAILED.md).

```powershell
.\setup.ps1           # install frontend/backend dependencies and migrate database
.\run-backend.ps1     # terminal 1: start Django API
.\run-android.ps1     # terminal 2: build/run on Android emulator or phone
```

Keep both run terminals open while using the app. For API routes, authentication, database changes, OTP integration, and property data, see [Backend and API guide](docs/BACKEND_GUIDE.md).

## Project map

- `HhectareApp/` — React Native mobile app
- `backend/` — Django project, REST API, migrations, and local SQLite database
- `docs/` — setup and backend guides
- `run-backend.ps1`, `run-android.ps1`, `setup.ps1` — Windows development helpers
