# Hhectare authentication

The app calls `http://10.0.2.2:8000/api/mobile/v1` on the Android emulator. The equivalent Windows host is `http://127.0.0.1:8000`. Append each path below to the API base. Send JSON and substitute real input for angle-bracket placeholders. Interactive API documentation is at [Swagger](http://127.0.0.1:8000/api/docs/).

## OTP modes

Choose one mode in `backend/.env`, then restart Django. The mobile endpoints and JWT flow stay the same. Request a new code after switching modes.

- `OTP_MODE=demo` with Django debug enabled accepts any six digits for registration and password recovery after a fresh OTP request. No message is delivered. The Windows launcher `run-backend.ps1` uses separate accounts, uploads and signing keys in `backend/.phone-demo/`. It accepts direct loopback and private IPv4 clients. Use only disposable data on trusted Wi-Fi because other clients can reset demo passwords. Never expose this server through a tunnel or proxy. Running Django directly with the standard settings limits demo verification to loopback.
- `OTP_MODE=builtin` is the fallback when no mode is configured. Django generates and checks real codes using the delivery settings below. With debug off or an ineligible request, demo mode falls back to builtin verification. Switching the launcher to builtin or API mode restores the normal database. Sign in again after switching.
- `OTP_MODE=api` uses the adapter in `backend/mobile_api/otp_api.py`. This mode requires `OTP_API_SEND_URL`, `OTP_API_VERIFY_URL` and `OTP_API_TOKEN` in the backend environment. Keep credentials out of the app and version control.

The proposed adapter uses HTTPS POST with Bearer authentication. Send receives JSON fields `identifier`, `channel`, `purpose` and `request_id` (the challenge UUID). The provider generates the OTP and returns `{"sent":true}`. Verify receives those same fields plus `code` as a string and returns `{"verified":true}` or `{"verified":false}`. Only HTTP 2xx and a Boolean true succeed. Adapt the payload, headers and response mapping to your actual provider contract before switching. A provider-issued challenge ID may require additional storage. Provider failures never enable demo verification.

## Requests and responses

| Method and path | Example request | Successful response | Common errors |
|---|---|---|---|
| POST `/auth/check-identifier/` | `{"identifier":"member@example.org"}` | 200 `{"exists":true,"verified":true}` | 400 invalid contact, 429 over 10 checks/minute per IP |
| POST `/auth/register/` | `{"identifier":"member@example.org","phone":"+919876543210","name":"<full name>","role":"Agent","agency_name":"<agency>","rera_number":"<registration>","password":"<password>","password2":"<password>","terms_accepted":true}` | 201 `{"message":"Verification code sent.","identifier":"member@example.org","channel":"email","requires_verification":true}` | 400 duplicate, invalid field, missing consent or password mismatch |
| POST `/auth/login/` | `{"identifier":"98765 43210","password":"<password>"}` | 200 session below | 401 credentials rejected, 403 `{"code":"unverified","detail":"Your account is not verified yet. A fresh verification code has been sent.","identifier":"member@example.org","channel":"email"}` for an unverified primary email |
| POST `/auth/verify-otp/` | `{"identifier":"member@example.org","code":"<six digits>","purpose":"register"}` | 200 session below. With `"purpose":"reset"` returns 200 `{"verified":true,"identifier":"member@example.org","reset_token":"<signed grant>"}` | 400 incorrect, expired, consumed or wrong purpose, 404 no account, 429 locked |
| POST `/auth/resend-otp/` | `{"identifier":"member@example.org","purpose":"register"}` | 200 `{"message":"A new verification code has been sent.","identifier":"member@example.org","channel":"email"}` | 400 invalid purpose or contact, 404 no account, 429 resend limit |
| POST `/auth/forgot-password/` | `{"identifier":"member@example.org"}` | 200 `{"message":"Password reset verification code sent.","identifier":"member@example.org","channel":"email"}` | 400 use primary contact, 404 no account, 429 limit |
| POST `/auth/reset-password/` | `{"identifier":"member@example.org","reset_token":"<signed grant>","new_password":"<new password>","new_password2":"<new password>"}` | 200 `{"message":"Password updated successfully. You can now log in."}` | 400 invalid, expired or reused grant, invalid password |
| POST `/auth/refresh/` | `{"refresh":"<refresh JWT>"}` | 200 `{"access":"<new access JWT>","refresh":"<new refresh JWT>"}` | 400 missing token, 401 expired or revoked |
| GET `/auth/me/` | Header `Authorization: Bearer <access JWT>` | 200 user object shown inside the session below | 401 missing, expired or revoked access |
| PATCH `/auth/me/` | Bearer token and optional `name`, `profile_photo` (multipart) or `remove_photo` (boolean) | 200 updated user. Omitted fields stay unchanged. | 400 invalid name, image or conflicting photo options. 401 invalid session. |

Example session

```json
{
  "access": "<access JWT>",
  "refresh": "<refresh JWT>",
  "user": {
    "id": 42, "name": "<full name>", "email": "member@example.org",
    "phone": "+919876543210", "role": "Agent", "is_verified": true,
    "agency_name": "<agency>", "rera_number": "<registration>"
  }
}
```

Registration accepts JSON when the user skips the optional profile photo. To include a photo, send the same fields as multipart form data with a single `profile_photo` image (up to 5 MB and 16 megapixels). Django stores a 256 × 256 JPEG thumbnail on the profile. The signed-in user receives `profile_photo` as a data URI after verification, at login and through `/auth/me/`. An empty value uses the default person icon.

A new identifier returns two false flags. An existing unverified account returns true and false, then the app requests a registration resend. Use the original contact to verify or recover the account. Either saved contact works for password login. A phone-first registration can supply an optional `email`. Agent fields are optional. Passwords require at least eight characters including a letter and a digit and must pass Django password validation.

For both purposes the service hashes six digits, expires codes after ten minutes and replaces previous active codes. Five failures lock the identifier for fifteen minutes. Resending keeps the remaining attempt count while the code is live. Up to three resends per rolling hour are allowed per contact and purpose, including repeated login or recovery sends. The app waits 30 seconds before offering resend. Reset grants last ten minutes and become invalid after a password change. Password changes invalidate JWTs. Remember me stores tokens in Keychain and restores the actual name and role via `/auth/me/`. Unchecked sessions refresh in memory only.

Validation errors can use `{"phone":["Enter a valid Indian mobile number."]}`. OTP failures return a detail and code such as `otp_invalid`, `otp_expired`, `otp_locked` or `otp_rate_limited`. Public auth requests can return 429. Sending endpoints can return 503 `provider_unavailable` and roll back issuance.

## Windows development

In PowerShell terminal one, use the existing virtual environment. Skip starting another server if Django is already running on 8000.

```powershell
Set-Location 'C:\Users\pramo\Office\Mobile-app\Hhecter\hhectare-mob\backend'
.\venv\Scripts\Activate.ps1
python manage.py check
python manage.py makemigrations --check --dry-run
python manage.py migrate
python manage.py spectacular --validate --fail-on-warn --file "$env:TEMP\hhectare-auth-schema.yml"
pytest -q
python manage.py runserver 127.0.0.1:8000
```

In terminal two, use the installed debug app. If Metro is already running, press R in that terminal instead of starting another instance.

```powershell
Set-Location 'C:\Users\pramo\Office\Mobile-app\Hhecter\hhectare-mob\HhectareApp'
npx tsc --noEmit
npm test -- --runInBand
$adb = "$env:USERPROFILE\AppData\Local\Android\Sdk\platform-tools\adb.exe"
& $adb devices
& $adb reverse tcp:8081 tcp:8081
npm start
```

Open Hhectare from the emulator launcher. A standalone release APK has bundled JavaScript and cannot reload from Metro.

1. Tap Login. Enter an unused email or Indian mobile and continue. Select Buyer, enter the full name, confirm the password, accept terms and create the account.
2. With Django debug mode enabled, read the code from the email body or development SMS line in terminal one. Paste it into the first box. Verify and check the greeting, initials and full profile name.
3. Sign out and sign in again. Try an incorrect password first. With Remember me selected, close and reopen the app to verify session restoration. Repeat without Remember me.
4. Choose Forgot Password, enter the latest reset code, set a new password and sign in. Repeat registration as Seller, Agent and Investor. Check the Seller and Agent dashboard and Listings tab, and Buyer and Investor Home, Explore and Saved tabs. Test saving a local property. Buyers can bookmark external listings and request details from the Hhectare team using their existing session. Direct external seller chat requires upstream support.
5. Leave a registration unfinished. Re-enter the identifier and verify the newest code. Test the countdown and expiration with disposable accounts.

## Deployment

Use HTTPS, a private random DJANGO_SECRET_KEY, DJANGO_DEBUG=false, explicit DJANGO_ALLOWED_HOSTS, OTP_EMAIL_PROVIDER=smtp and STARTTLS settings from backend/.env.example. The installed Django 6.1 uses MAILERS. Production SMS requires an adapter in send_otp and currently fails closed. Keep TRUSTED_PROXY_COUNT at zero unless a trusted proxy overwrites incoming forwarding headers. Use a shared Django cache for DRF throttling across workers. OTP limits are database-backed. Existing tokens without the password-revocation claim require a fresh sign-in. Agent and Investor use Seller and Buyer dashboards respectively until dedicated screens exist.

## Implementation map

These paths are relative to the repository root. The working tree already contained partial authentication changes before this pass.

### New files

- `docs/AUTHENTICATION.md` contains the contracts, deployment notes, and verification procedure.
- `backend/mobile_api/migrations/0005_secure_otp.py` and `HhectareApp/__tests__/Session.test.ts` are described below.

### Frontend changes

- `HhectareApp/src/screens/auth/` contains the existing coordinator and styles plus the in-progress IdentifierStep, PasswordStep, RegisterStep, OtpStep, ResetPasswordStep and authValidation files. These now handle the verification branch, loading, inline errors, password recovery and consent.
- `src/components/ui/PrimaryButton.tsx` supports disabled and busy accessibility states and a loading spinner.
- `src/services/api/auth.ts` and `client.ts` handle typed API calls, shared messages, secure token storage, memory-only sessions and concurrent refresh.
- `src/context/AuthContext.tsx`, `src/navigation/AppNavigator.tsx` and the existing `src/navigation/routes.ts` role mapping handle startup, sign-in, expiry and sign-out.
- `src/screens/buyer/home/BuyerHomeScreen.tsx`, its styles, `src/screens/seller/dashboard/SellerDashboardScreen.tsx` and `src/screens/common/profile/ProfileScreen.tsx` use the session name and contact information.
- `src/context/MarketplaceContext.tsx` and `src/services/api/marketplace.ts` scope seller listings, clear account-specific data and load real local properties alongside external results.

### Backend changes

- `backend/mobile_api/models.py` extends the existing profile and OTP records. The app uses Django User first and last name fields. Buyer, Seller, Agent and Investor are the supported roles.
- `backend/mobile_api/otp.py` handles email and phone normalization, secure generation, hashing, lockouts, one-time consumption and delivery.
- `backend/mobile_api/serializers.py` and `views.py` enforce validation, token issuance and password reset, with OpenAPI annotations. The existing `urls.py` already registered all nine authentication routes.
- `backend/config/settings.py`, `backend/.env.example` and `backend/requirements.txt` document and configure the installed Django 6.1 mailer, SimpleJWT password revocation, throttling and SQLite transactions. No native dependency changes.
- `docs/API.md` and `docs/BACKEND_GUIDE.md` link to the current flow.

### Database migrations

- Existing 0003 added Agent/Investor roles, agency and RERA fields, verification status and hashed OTP records. Existing 0004 verified legacy profiles and normalized Indian phone numbers. Both had already run in this workspace.
- Applied 0005 adds OTP ownership and resend tracking and marks unbound active codes consumed. It records the primary channel for new registrations and enforces one active OTP per identifier and purpose, plus uniqueness of nonempty phone numbers. Normalized registration emails use Django’s unique username field and a case-insensitive email lookup. Existing passwords, names and roles are untouched. Check duplicate phone numbers before applying to other databases.

### Test files

- `backend/mobile_api/tests.py` covers the API, legacy migration, OTP rules, password reset, JWT revocation, role permissions, property saves and a live HTTP round trip with a captured console mail stream.
- `HhectareApp/__tests__/AuthFlow.test.tsx` exercises form behavior and error paths. `HhectareApp/__tests__/Session.test.ts` covers Keychain persistence, memory-only refresh and role destinations. The existing app smoke test runs with both.
