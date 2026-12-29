# Hhectare Mobile API map

API base: `/api/mobile/v1/`  
OpenAPI schema: `/api/schema/`  
Swagger UI: `/api/docs/`

| Method | Route | Access | Purpose |
|---|---|---|---|
| GET | `/health/` | Public | Health check |
| POST | `/auth/register/` | Public | Create unverified account and send OTP |
| POST | `/auth/check-identifier/` | Public | Check existence and verification status |
| POST | `/auth/verify-otp/` | Public | Verify registration or password reset |
| POST | `/auth/resend-otp/` | Public | Replace an active code |
| POST | `/auth/forgot-password/` | Public | Request password reset |
| POST | `/auth/reset-password/` | Reset token | Change password |
| POST | `/auth/login/` | Public | Sign in with email/mobile and password |
| POST | `/auth/refresh/` | Refresh token | Refresh access token |
| GET | `/auth/me/` | Authenticated | Current user and role |
| GET | `/properties/` | Public | Browse/search active listings |
| GET | `/properties/{uuid}/` | Public | Listing details |
| POST | `/properties/` | Seller | Create a land listing |
| PUT/PATCH/DELETE | `/properties/{uuid}/` | Listing owner | Update or remove own listing |
| GET/POST | `/saved/` | Buyer | List saved properties / save one (`property_id`) |
| DELETE | `/saved/{uuid}/` | Buyer | Remove saved property |
| GET/POST | `/enquiries/` | Buyer to create; role-scoped to read | List/send enquiries |
| PATCH | `/enquiries/{uuid}/` | Listing owner | Update enquiry status |

Use `mine=true` for the authenticated seller or agent’s own listings. Property filters: `search`, `category`, `location`, `verified`, `min_price`, `max_price`. Seller property creation accepts multipart form data with up to 10 repeated `media` file parts (images and videos); responses include `media: [{url, type, position}]`. In local development, uploaded files are served from `/media/`. See [authentication examples](AUTHENTICATION.md). Logout, KYC, subscriptions, and seller dashboard summary routes are not implemented in the current API. See [Backend guide](BACKEND_GUIDE.md) for file locations and extension steps.
