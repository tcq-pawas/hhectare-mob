# Django backend and API guide

Ye guide batata hai API kahan defined hai, frontend API ko kahan call karta hai, OTP kaise verify karna hai, aur apni land listings database se app mein kaise dikhani hain.

## Important files

| Kaam | File/location |
|---|---|
| Django settings, DB engine, hosts, DRF/JWT | `backend/config/settings.py` |
| Top-level API/schema URLs | `backend/config/urls.py` |
| Mobile API route list | `backend/mobile_api/urls.py` |
| Endpoint logic, auth, permissions, property filtering | `backend/mobile_api/views.py` |
| Request/response validation and field mapping | `backend/mobile_api/serializers.py` |
| Profile, Property, PropertyMedia, SavedProperty, Enquiry tables | `backend/mobile_api/models.py` |
| Database migrations | `backend/mobile_api/migrations/` |
| Frontend API base URL | `HhectareApp/src/constants/config.ts` |
| Axios, JWT storage, 401 token refresh | `HhectareApp/src/services/api/client.ts` |
| Frontend login/register requests | `HhectareApp/src/services/api/auth.ts` |
| Property/save/enquiry requests and JSON→UI mapping | `HhectareApp/src/services/api/marketplace.ts` |
| Auth/session and auto-registration flow | `HhectareApp/src/context/AuthContext.tsx` |
| Property UI data shape | `HhectareApp/src/types.ts` |

[Find frontend screens, components and styles](../HhectareApp/UI_GUIDE.md). Demo listings are defined in [seed_demo_land.py](../backend/mobile_api/management/commands/seed_demo_land.py).

## Current endpoints

Base path: `/api/mobile/v1/`. `GET /api/schema/` returns OpenAPI schema and `/api/docs/` opens Swagger.

| Method | Endpoint | Auth/role | Use |
|---|---|---|---|
| GET | `/health/` | Public | Backend health check |
| POST | `/auth/register/` | Public | Register and send verification code |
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

Start backend, create/login as **Seller**, open Seller dashboard, then **Add a new piece of land**. The gallery picker accepts up to 10 photos and videos together. The app sends the selected files as multipart form data; Django stores file records in `PropertyMedia` and files under `backend/media/properties/`. The property response includes a `media` array with each file URL and type. During local development, Django serves those files from `/media/`; production should configure durable media storage and a web server/CDN rather than local disk.

The listing feed is ordered by newest creation time first. Newly published Active listings therefore appear at the top of buyer Home and search results. Draft listings are only visible to their seller.

### Hhectare requests for external listings

The buyer’s Hhectare session authorizes bookmarks at /external/saved/ and requests at /external/enquiries/ under the mobile API. These records stay in Django. No credentials or messages are forwarded to X-Realtors. Each buyer has one request per listing. The team can review pending requests and post a reply in My enquiries from the backend folder.

    python manage.py external_enquiries --settings=config.local_server
    python manage.py external_enquiries --settings=config.local_server --id REQUEST_UUID --reply "Reply text"

Use the same settings as the running backend. The phone demo uses a separate database. A reply replaces the previous response. Local seller conversations continue to use /enquiries/.

### Connect the X-Realtors feed

Buyer Home and search combine local Active listings with properties returned by X-Realtors `GET /api/v1/properties/` over HTTPS using a separate unauthenticated client. The app reads all public pages directly, including sale and rent records. If that fails, it tries the Django proxy and its cached feed. When the laptop is offline, the public feed still works with internet access. Login, enquiries, bookmarks, publishing and local listings require the Django server. The seller's own listings still use the local Django API. The proxy keeps the X-Realtors credential out of the mobile app. JWT-shaped access tokens use `Authorization: Bearer ...`; opaque DRF tokens use `Authorization: Token ...`. The upstream feed is read-only because the supplied OpenAPI file has no mobile login/token endpoint or agent listing-create/media-upload endpoint.

Copy `backend/.env.example` to `backend/.env`, then set:

```dotenv
X_REALTORS_API_BASE_URL=https://x-realtors.in
X_REALTORS_API_TOKEN=your-access-token
# Optional; leave blank to auto-detect JWT (Bearer) vs DRF token (Token).
X_REALTORS_API_AUTH_SCHEME=
# Refresh token; the API refresh route must be configured before auto-renewal works.
X_REALTORS_API_REFRESH_TOKEN=
```

The URL is the server origin; Django requests `BASE_URL/api/v1/properties/`. Keep `backend/.env` private. The refresh-token setting is stored by Django, but automatic renewal needs the provider's refresh endpoint and request format; the supplied OpenAPI file does not document one. Restart `run-backend.ps1` after changing credentials. Home and Search show available listings and a retry notice if either feed is unavailable. Seller's own Listings screen continues to use the local Django API.

If the app says **Django API connected** but **Connection to x-realtors.in timed out**, the phone can reach the local Django server but Django cannot open HTTPS to the upstream host. A timeout is a network/server reachability failure, not an expired token. From the same computer that runs Django, check `Test-NetConnection x-realtors.in -Port 443`. If `TcpTestSucceeded` is false, restore outbound port 443 access or contact the X-Realtors API host; changing the token will not fix a TCP timeout. A 401/403 response instead means the host was reached and the configured credential/auth scheme should be checked.

Home and Search share data from `MarketplaceContext`. While the app is active, failed feeds retry after 60 seconds. Django saves the last complete unfiltered catalogue to `backend/.listing-cache/` and may serve it for up to 24 hours on upstream network failures or 5xx errors. A successful empty response clears the previous results. The response header `X-Listing-Source` indicates `live` or `cached`. Without a previous successful fetch, only available local properties can appear during an outage. For your own local listing to appear for buyers, make sure its status is `Active`. It is not automatically verified: `verified` is read-only and defaults to false.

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

Close the shell with `exit()`, refresh/reopen the app, and check Buyer Home. The legacy `image` URL field remains supported for existing records; new app uploads use the `media` file collection.

## Change fields or API behavior

1. Change table fields/choices in `backend/mobile_api/models.py`.
2. Create a migration: from `backend`, run `venv\Scripts\python.exe manage.py makemigrations mobile_api`; apply it with `venv\Scripts\python.exe manage.py migrate`.
3. Expose/validate fields in `backend/mobile_api/serializers.py` and add permissions/query behavior in `views.py`.
4. Register routes in `backend/mobile_api/urls.py`.
5. Update the frontend service mapping (`HhectareApp/src/services/api/marketplace.ts`) and `Property` type (`HhectareApp/src/types.ts`) to match the JSON shape; then update the screen/component that renders it.
6. Check the endpoint in Swagger at `/api/docs/` and run type-check/tests.

Keep category/status values consistent in both Django models and the TypeScript `LandCategory`/`Property` types. The UI adapter `toProperty()` converts API numeric/area fields into the frontend's display shape.

## OTP authentication

See [authentication contracts and Windows testing](AUTHENTICATION.md). The server issues JWTs after verification or verified password login. Registration, resend and password recovery use the same delivery service in `mobile_api/otp.py`.

### Contact messages

Signed-in users can send up to 2,000 characters via POST `/api/mobile/v1/contact/`. In the backend directory, run `python manage.py support_inbox --settings=config.local_server` to read open messages. Use `--resolve ID` after following up with the sender. The inbox contains private contact information and should only be read by support staff.
