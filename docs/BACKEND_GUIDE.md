# Django backend and API guide

Ye guide batata hai API kahan defined hai, frontend API ko kahan call karta hai, OTP kaise add karna hai, aur apni land listings database se app mein kaise dikhani hain.

## Important files

| Kaam | File/location |
|---|---|
| Django settings, DB engine, hosts, DRF/JWT | `backend/config/settings.py` |
| Top-level API/schema URLs | `backend/config/urls.py` |
| Mobile API route list | `backend/mobile_api/urls.py` |
| Endpoint logic, auth, permissions, property filtering | `backend/mobile_api/views.py` |
| Request/response validation and field mapping | `backend/mobile_api/serializers.py` |
| Profile, Property, SavedProperty, Enquiry tables | `backend/mobile_api/models.py` |
| Database migrations | `backend/mobile_api/migrations/` |
| Frontend API base URL | `HhectareApp/src/constants/config.ts` |
| Axios, JWT storage, 401 token refresh | `HhectareApp/src/services/api/client.ts` |
| Frontend login/register requests | `HhectareApp/src/services/api/auth.ts` |
| Property/save/enquiry requests and JSON→UI mapping | `HhectareApp/src/services/api/marketplace.ts` |
| Auth/session and auto-registration flow | `HhectareApp/src/context/AuthContext.tsx` |
| Property UI data shape and demo listings | `HhectareApp/src/types.ts` |

Frontend screen map: `src/navigation/AppNavigator.tsx` controls screens and routes; `src/screens/auth/UnifiedLoginScreen.tsx` is the unified auth UI; `src/screens/buyer/` has Buyer screens; `src/screens/seller/` has Seller screens; reusable building blocks live in `src/components/` and `src/components/ui/`; shared colors/design tokens live in `src/theme/`. Each screen's layout rules are in its matching `*.styles.ts` file.

## Current endpoints

Base path: `/api/mobile/v1/`. `GET /api/schema/` returns OpenAPI schema and `/api/docs/` opens Swagger.

| Method | Endpoint | Auth/role | Use |
|---|---|---|---|
| GET | `/health/` | Public | Backend health check |
| POST | `/auth/register/` | Public | Create Buyer/Seller and return JWT |
| POST | `/auth/login/` | Public | Email/mobile + password login |
| POST | `/auth/refresh/` | Refresh token | Get new access token |
| GET | `/auth/me/` | Authenticated | Current user and role |
| GET | `/properties/` | Public | Active property listings; search/filter supported |
| GET | `/properties/{uuid}/` | Public | Property detail |
| POST | `/properties/` | Seller | Create a listing |
| PUT/PATCH/DELETE | `/properties/{uuid}/` | Owner Seller | Change/remove own listing |
| GET/POST | `/saved/` | Buyer | List/save a property (`property_id`) |
| DELETE | `/saved/{uuid}/` | Buyer | Unsave a property |
| GET/POST | `/enquiries/` | Authenticated; create requires Buyer | List/send enquiries (`property_id`, `message`) |
| PATCH | `/enquiries/{uuid}/` | Seller owning the listing | Update enquiry status |

Property list query params include `search`, `category`, `location`, `verified=true`, `min_price`, and `max_price`. Anonymous and Buyer list results show `Active` records. Seller accounts can also see their own non-active records. Property status choices: `Active`, `Pending`, `Draft`, `Paused`; the current serializer defaults new listings to `Active`.

## Add your property data

### From the app (recommended)

Start backend, create/login as **Seller**, open Seller dashboard, then **Add a new piece of land**. `HhectareApp/src/screens/seller/AddLandScreen.tsx` calls `createListing()` in `src/services/api/marketplace.ts`. Django validates and stores it in `Property` through `PropertySerializer` and `PropertyViewSet`.

Buyer home fetches `GET /properties/` via `MarketplaceContext`. A non-empty API result replaces demo listings; if the API returns an empty list, demo cards are kept for preview. For your own listing to appear for buyers, make sure its status is `Active`. It is not automatically verified: `verified` is read-only and defaults to false.

### Database location and database choice

Default development database is SQLite: `backend/db.sqlite3`. `run-backend.ps1` runs migrations when started. Back up this file before moving/resetting a local database; do not commit secrets or real user data.

To use PostgreSQL or another DB, update `DATABASES` in `backend/config/settings.py`, install that database's Python driver in `backend/requirements.txt`, set credentials through environment variables, then run `python manage.py migrate`. Keep credentials out of source control. A production deployment also needs `DJANGO_SECRET_KEY`, `DJANGO_DEBUG=false`, `DJANGO_ALLOWED_HOSTS`, HTTPS, backups, and a production server.

### Add a demo/test record through Django shell

From the project root, run:

```powershell
backend\venv\Scripts\python.exe backend\manage.py shell
```

Then in the shell, use an existing Seller's email and create a record (replace example values):

```python
from django.contrib.auth import get_user_model
from mobile_api.models import Property

seller = get_user_model().objects.get(email="seller@example.com")
Property.objects.create(
    owner=seller,
    title="Mulshi orchard plot",
    category="Agricultural",
    location="Mulshi, Pune",
    district="Pune",
    area=1.5,
    area_unit="Acres",
    price=4500000,
    image="https://example.com/land.jpg",
    description="Add your property description.",
    status="Active",
)
```

Close the shell with `exit()`, refresh/reopen the app, and check Buyer Home. Change `image` to a publicly reachable image URL or upload support must be implemented separately (current API uses URLField, not file upload).

## Change fields or API behavior

1. Change table fields/choices in `backend/mobile_api/models.py`.
2. Create a migration: from `backend`, run `venv\Scripts\python.exe manage.py makemigrations mobile_api`; apply it with `venv\Scripts\python.exe manage.py migrate`.
3. Expose/validate fields in `backend/mobile_api/serializers.py` and add permissions/query behavior in `views.py`.
4. Register routes in `backend/mobile_api/urls.py`.
5. Update the frontend service mapping (`HhectareApp/src/services/api/marketplace.ts`) and `Property` type (`HhectareApp/src/types.ts`) to match the JSON shape; then update the screen/component that renders it.
6. Check the endpoint in Swagger at `/api/docs/` and run type-check/tests.

Keep category/status values consistent in both Django models and the TypeScript `LandCategory`/`Property` types. The UI adapter `toProperty()` converts API numeric/area fields into the frontend's display shape.

## Add OTP authentication

OTP endpoints **are not implemented yet**. Current app login is email/mobile + password. To add OTP:

1. Decide if OTP replaces password login or verifies a phone/email before password login. Choose an SMS/email provider; do not hard-code provider keys in Python/TypeScript.
2. Add request/verify serializers in `backend/mobile_api/serializers.py` and views in `views.py`; register routes in `mobile_api/urls.py` (for example `POST /auth/otp/request/` and `POST /auth/otp/verify/`).
3. Store only a hashed code with expiry, enforce resend/attempt rate limits, avoid returning the code in API responses, and issue access/refresh JWTs only after successful verification. Add tests for invalid, expired, reused, and rate-limited codes.
4. Configure provider credentials in environment variables and read them from `backend/config/settings.py`. For local development, use a fake/test provider that does not expose real OTPs to clients.
5. Add request/verify calls in `HhectareApp/src/services/api/auth.ts`; update `UnifiedLoginScreen.tsx` and `AuthContext.tsx` to send identifier + OTP and pass the resulting token response to `saveSession()` in `services/api/client.ts`.
6. Keep the frontend session response shape compatible with `AuthSession` (`access`, `refresh`, and `user` containing `id`, `name`, `role`, `email`). Then check protected endpoints and refresh-token behavior.

After backend model changes, remember migrations. After adding a native frontend package, rebuild Android/iOS; JS-only API changes can use Fast Refresh.
