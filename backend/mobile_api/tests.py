from datetime import timedelta

from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.utils import timezone
import pytest
from rest_framework.test import APIClient

from mobile_api.models import OTP, Profile
from mobile_api.otp import issue_otp

User = get_user_model()


@pytest.fixture(autouse=True)
def clear_throttle_cache(settings):
    settings.OTP_MODE = 'builtin'
    settings.DEBUG = True
    cache.clear()
    yield
    cache.clear()


@pytest.fixture
def api_client():
    return APIClient()


def _create_user(
    *,
    email="anand@example.com",
    phone="+919876543210",
    password="Password123",
    role=Profile.Role.BUYER,
    name="Anand Deshmukh",
    is_verified=True,
):
    first, _, last = name.partition(" ")
    user = User.objects.create_user(
        username=email,
        email=email,
        password=password,
        first_name=first,
        last_name=last,
    )
    Profile.objects.create(user=user, role=role, phone=phone, is_verified=is_verified)
    return user


@pytest.mark.django_db
def test_check_identifier_existing_new_and_no_data_leak(api_client):
    _create_user(email="pramod@example.com", phone="+919876543210", is_verified=True)

    # Normalizes email case and Indian phone formats
    res_email = api_client.post("/api/mobile/v1/auth/check-identifier/", {"identifier": "  PRAMOD@Example.com "}, format="json")
    assert res_email.status_code == 200
    assert res_email.json() == {"exists": True, "verified": True}

    res_phone = api_client.post("/api/mobile/v1/auth/check-identifier/", {"identifier": "98765 43210"}, format="json")
    assert res_phone.status_code == 200
    assert res_phone.json() == {"exists": True, "verified": True}

    res_new = api_client.post("/api/mobile/v1/auth/check-identifier/", {"identifier": "+91 91234-56789"}, format="json")
    assert res_new.status_code == 200
    assert res_new.json() == {"exists": False, "verified": False}

    res_bad = api_client.post("/api/mobile/v1/auth/check-identifier/", {"identifier": "12345"}, format="json")
    assert res_bad.status_code == 400


@pytest.mark.django_db
def test_check_identifier_throttling(api_client):
    for i in range(10):
        res = api_client.post("/api/mobile/v1/auth/check-identifier/", {"identifier": f"user{i}@example.com"}, format="json")
        assert res.status_code == 200
    blocked = api_client.post("/api/mobile/v1/auth/check-identifier/", {"identifier": "user11@example.com"}, format="json")
    assert blocked.status_code == 429


@pytest.mark.django_db
def test_register_and_verify_otp_flow(api_client, settings, monkeypatch):
    monkeypatch.setattr("mobile_api.otp.send_otp", lambda *args: None)
    settings.DEBUG = False

    weak = api_client.post(
        "/api/mobile/v1/auth/register/",
        {
            "terms_accepted": True,
            "role": "Buyer",
            "name": "Riya Kulkarni",
            "identifier": "98765 43210",
            "password": "onlyletters",
            "password2": "onlyletters",
        },
        format="json",
    )
    assert weak.status_code == 400

    res = api_client.post(
        "/api/mobile/v1/auth/register/",
        {
            "terms_accepted": True,
            "role": "Agent",
            "name": "Riya Kulkarni",
            "identifier": "98765 43210",
            "email": "riya@agency.in",
            "password": "Hhectare#2026",
            "password2": "Hhectare#2026",
            "agency_name": "Sahyadri Lands",
            "rera_number": "A52100001234",
        },
        format="json",
    )
    assert res.status_code == 201
    data = res.json()
    assert data["requires_verification"] is True
    assert data["identifier"] == "+919876543210"
    assert "access" not in data
    assert "debug_otp" not in data

    user = User.objects.get(email="riya@agency.in")
    assert user.profile.is_verified is False
    assert user.profile.role == Profile.Role.AGENT
    assert user.profile.agency_name == "Sahyadri Lands"

    otp_row = OTP.objects.get(identifier="+919876543210", consumed_at__isnull=True)
    # Only hash is stored in DB
    assert not otp_row.code_hash.isdigit()

    # Re-issue known code to verify end-to-end
    _, code = issue_otp("+919876543210", OTP.Channel.SMS, OTP.Purpose.REGISTER)
    # Previous OTP must have been invalidated (only 1 active OTP)
    otp_row.refresh_from_db()
    assert otp_row.consumed_at is not None

    verify_res = api_client.post(
        "/api/mobile/v1/auth/verify-otp/",
        {"identifier": "+919876543210", "code": code, "purpose": "register"},
        format="json",
    )
    assert verify_res.status_code == 200
    verify_data = verify_res.json()
    assert verify_data["access"]
    assert verify_data["refresh"]
    assert verify_data["user"]["name"] == "Riya Kulkarni"
    assert verify_data["user"]["role"] == "Agent"

    user.profile.refresh_from_db()
    assert user.profile.is_verified is True


@pytest.mark.django_db
def test_otp_expiry_lockout_and_resend_limit(api_client):
    _create_user(email="otp@example.com", phone="", is_verified=False)

    # Expired OTP
    otp, code = issue_otp("otp@example.com", OTP.Channel.EMAIL, OTP.Purpose.REGISTER)
    OTP.objects.filter(pk=otp.pk).update(expires_at=timezone.now() - timedelta(minutes=1))
    expired_res = api_client.post(
        "/api/mobile/v1/auth/verify-otp/",
        {"identifier": "otp@example.com", "code": code, "purpose": "register"},
        format="json",
    )
    assert expired_res.status_code == 400
    assert expired_res.json()["code"] == "otp_expired"

    # Max 3 resends per hour
    for _ in range(3):
        resend_ok = api_client.post(
            "/api/mobile/v1/auth/resend-otp/",
            {"identifier": "otp@example.com", "purpose": "register"},
            format="json",
        )
        assert resend_ok.status_code == 200
    resend_blocked = api_client.post(
        "/api/mobile/v1/auth/resend-otp/",
        {"identifier": "otp@example.com", "purpose": "register"},
        format="json",
    )
    assert resend_blocked.status_code == 429
    assert resend_blocked.json()["code"] == "otp_rate_limited"

    # Reset recent OTP timestamps to test 5-attempt lockout cleanly
    OTP.objects.filter(identifier="otp@example.com").delete()
    _, actual = issue_otp("otp@example.com", OTP.Channel.EMAIL, OTP.Purpose.REGISTER)
    wrong = f"{(int(actual)+1)%1000000:06d}"
    for attempt in range(4):
        bad = api_client.post(
            "/api/mobile/v1/auth/verify-otp/",
            {"identifier": "otp@example.com", "code": wrong, "purpose": "register"},
            format="json",
        )
        assert bad.status_code == 400
        assert bad.json()["code"] == "otp_invalid"

    locked = api_client.post(
        "/api/mobile/v1/auth/verify-otp/",
        {"identifier": "otp@example.com", "code": wrong, "purpose": "register"},
        format="json",
    )
    assert locked.status_code == 429
    assert locked.json()["code"] == "otp_locked"


@pytest.mark.django_db
def test_login_unverified_user_redirects_to_otp(api_client):
    _create_user(email="unverified@example.com", phone="+919988776655", password="Password1", is_verified=False)

    wrong_pw = api_client.post(
        "/api/mobile/v1/auth/login/",
        {"identifier": "unverified@example.com", "password": "WrongPassword1"},
        format="json",
    )
    assert wrong_pw.status_code == 401

    unverified = api_client.post(
        "/api/mobile/v1/auth/login/",
        {"identifier": "unverified@example.com", "password": "Password1"},
        format="json",
    )
    assert unverified.status_code == 403
    assert unverified.json()["code"] == "unverified"
    assert OTP.objects.filter(identifier="unverified@example.com", consumed_at__isnull=True).count() == 1


@pytest.mark.django_db
def test_forgot_and_reset_password_flow(api_client):
    _create_user(email="reset@example.com", phone="", password="OldPassword1", is_verified=True)

    old_session = api_client.post(AUTH+"login/", {"identifier":"reset@example.com", "password":"OldPassword1"}).json()
    forgot = api_client.post("/api/mobile/v1/auth/forgot-password/", {"identifier": "reset@example.com"}, format="json")
    assert forgot.status_code == 200

    _, code = issue_otp("reset@example.com", OTP.Channel.EMAIL, OTP.Purpose.RESET)
    verify = api_client.post(
        "/api/mobile/v1/auth/verify-otp/",
        {"identifier": "reset@example.com", "code": code, "purpose": "reset"},
        format="json",
    )
    assert verify.status_code == 200
    reset_token = verify.json()["reset_token"]

    reset = api_client.post(
        "/api/mobile/v1/auth/reset-password/",
        {
            "identifier": "reset@example.com",
            "reset_token": reset_token,
            "new_password": "NewPassword2",
            "new_password2": "NewPassword2",
        },
        format="json",
    )
    assert reset.status_code == 200

    assert api_client.get(AUTH+"me/", HTTP_AUTHORIZATION="Bearer "+old_session["access"]).status_code == 401
    assert api_client.post(AUTH+"refresh/", {"refresh": old_session["refresh"]}).status_code == 401

    # Reset token cannot be reused
    reuse = api_client.post(
        "/api/mobile/v1/auth/reset-password/",
        {
            "identifier": "reset@example.com",
            "reset_token": reset_token,
            "new_password": "NewPassword3",
            "new_password2": "NewPassword3",
        },
        format="json",
    )
    assert reuse.status_code == 400

    login_ok = api_client.post(
        "/api/mobile/v1/auth/login/",
        {"identifier": "reset@example.com", "password": "NewPassword2"},
        format="json",
    )
    assert login_ok.status_code == 200
    assert login_ok.json()["access"]


@pytest.mark.django_db
@pytest.mark.parametrize("buyer,seller", [("Buyer","Seller"), ("Investor","Agent")])
def test_investor_and_agent_permissions(api_client, buyer, seller):
    investor = _create_user(email="inv@example.com", phone="", role=buyer, is_verified=True)
    agent = _create_user(email="agt@example.com", phone="", role=seller, is_verified=True)

    api_client.force_authenticate(user=agent)
    prop_res = api_client.post(
        "/api/mobile/v1/properties/",
        {
            "title": "Agent Highway Plot",
            "category": "Commercial",
            "location": "Lonavala, Pune",
            "area": "1.50",
            "area_unit": "Acres",
            "price": "5000000",
            "status": "Active",
        },
        format="json",
    )
    assert prop_res.status_code == 201
    prop_id = prop_res.json()["id"]

    assert api_client.get("/api/mobile/v1/properties/?mine=true").json()[0]["id"] == prop_id
    other = _create_user(email="other@example.org", phone="", role=seller)
    api_client.force_authenticate(user=other)
    assert api_client.get("/api/mobile/v1/properties/?mine=true").json() == []
    api_client.force_authenticate(user=investor)
    save_res = api_client.post("/api/mobile/v1/saved/", {"property_id": prop_id}, format="json")
    assert save_res.status_code == 201
    assert api_client.get("/api/mobile/v1/saved/").json()[0]["property"]["id"] == prop_id
    assert api_client.delete(f"/api/mobile/v1/saved/{prop_id}/").status_code == 204
    api_client.force_authenticate(user=None)
    assert api_client.get("/api/mobile/v1/properties/").status_code == 200


AUTH = "/api/mobile/v1/auth/"


@pytest.mark.django_db
@pytest.mark.parametrize("role", Profile.Role.values)
def test_registration_session_and_recovery(api_client, role, mailoutbox):
    import re
    import secrets

    password = secrets.token_hex(12) + "a1"
    contact = {"identifier": "test@example.org"}
    payload = dict(contact, name="  Test   Account ", role=role, phone="98765-43210",
                   terms_accepted=True, password=password, password2=password)
    post = api_client.post
    assert post(AUTH+"register/", payload).status_code == 201
    assert len(mailoutbox) == 1
    code = re.search(r"[0-9]{6}", mailoutbox[0].body).group()
    verification = dict(contact, purpose="register", code=code)
    session = post(AUTH+"verify-otp/", verification).json()
    assert session["user"]["name"] == "Test Account"
    assert session["user"]["role"] == role
    assert session["user"]["is_verified"]
    assert post(AUTH+"verify-otp/", verification).status_code == 400
    assert post(AUTH+"resend-otp/", dict(contact, purpose="register")).status_code == 400
    assert post(AUTH+"forgot-password/", {"identifier": payload["phone"]}).status_code == 400
    login = post(AUTH+"login/", {"identifier": payload["phone"], "password": password})
    assert login.status_code == 200
    refreshed = post(AUTH+"refresh/", {"refresh": session["refresh"]}).json()
    assert api_client.get(AUTH+"me/", HTTP_AUTHORIZATION="Bearer "+refreshed["access"]).json() == session["user"]
    assert post(AUTH+"register/", dict(payload, phone="")).status_code == 400
    assert post(AUTH+"register/", dict(payload, identifier="other@example.org")).status_code == 400
    for _ in range(4):
        assert post(AUTH+"forgot-password/", contact).status_code == 200
    assert post(AUTH+"forgot-password/", contact).status_code == 429


@pytest.mark.django_db
@pytest.mark.parametrize("invalid", [
    {"terms_accepted": False}, {"identifier": "bad@"}, {"identifier": "abc9876543210"},
    {"identifier": "9876543210", "phone": "9123456789"}, {"email": "other@example.org"},
    {"name": " X "}, {"role": "Staff"}, {"password2": "different"}, {"password": "short1"},
])
def test_reject_invalid_registration(api_client, invalid):
    import secrets
    password = secrets.token_hex(12) + "a1"
    data = dict(name="Test Account", identifier="signup@example.org", terms_accepted=True,
                password=password, password2=password)
    assert api_client.post(AUTH+"register/", {**data, **invalid}).status_code == 400
    assert not User.objects.exists()


@pytest.mark.django_db
def test_production_console_disabled(api_client, settings, capsys, caplog):
    settings.DEBUG = False
    settings.OTP_EMAIL_PROVIDER = settings.OTP_SMS_PROVIDER = "console"
    user = _create_user()
    for identifier in (user.email, user.profile.phone):
        assert api_client.post(AUTH+"forgot-password/", {"identifier": identifier}).status_code == 503
    assert not OTP.objects.exists()
    assert "Code:" not in capsys.readouterr().out + caplog.text


@pytest.mark.django_db
def test_development_sms(api_client, settings, capsys):
    import re
    settings.DEBUG = True
    user = _create_user()
    response = api_client.post(AUTH+"forgot-password/", {"identifier": user.profile.phone})
    assert response.status_code == 200 and "debug_otp" not in response.json()
    assert re.search(r"Code: [0-9]{6}", capsys.readouterr().out)


@pytest.mark.django_db(transaction=True)
def test_existing_profile_migrates_and_logs_in(api_client):
    import secrets
    from django.contrib.auth.hashers import make_password
    from django.db import connection
    from django.db.migrations.executor import MigrationExecutor

    before = [("mobile_api", "0002_propertymedia")]
    executor = MigrationExecutor(connection)
    after = executor.loader.graph.leaf_nodes()
    executor.migrate(before)
    try:
        apps = executor.loader.project_state(before).apps
        password = secrets.token_hex(16)
        user = apps.get_model("auth", "User").objects.create(
            username="legacy", email="legacy@example.org", first_name="Legacy", password=make_password(password)
        )
        apps.get_model("mobile_api", "Profile").objects.create(user=user, role="Seller", phone="9876543210")
    finally:
        MigrationExecutor(connection).migrate(after)
    result = api_client.post(AUTH+"login/", {"identifier": "+919876543210", "password": password}).json()
    assert result["user"]["name"] == "Legacy"
    assert result["user"]["role"] == "Seller"
    assert result["user"]["is_verified"]


def test_live_registration_and_reset(live_server, settings):
    """Exercise real HTTP and console email without writing to the development DB."""
    import io
    import json
    import re
    import secrets
    from urllib.request import Request, urlopen

    output = io.StringIO()
    settings.DEBUG = True
    settings.MAILERS = {"default": {
        "BACKEND": "django.core.mail.backends.console.EmailBackend",
        "OPTIONS": {"stream": output},
    }}
    settings.ALLOWED_HOSTS = ["localhost", "127.0.0.1", "testserver"]

    def post(endpoint, data):
        request = Request(live_server.url + AUTH + endpoint + "/", json.dumps(data).encode(),
                          {"Content-Type": "application/json"})
        with urlopen(request, timeout=10) as response:
            return json.load(response)

    def latest_code():
        return re.findall(r"OTP code is ([0-9]{6})", output.getvalue())[-1]

    contact = {"identifier": "live@example.org"}
    password = secrets.token_hex(16) + "a1"
    assert post("check-identifier", contact) == {"exists": False, "verified": False}
    registration = post("register", dict(contact, name="HTTP Test", role="Seller", password=password,
                                         password2=password, terms_accepted=True))
    assert registration["requires_verification"] and "access" not in registration
    session = post("verify-otp", dict(contact, code=latest_code(), purpose="register"))
    assert session["user"]["name"] == "HTTP Test"
    assert post("login", dict(contact, password=password))["user"] == session["user"]
    post("forgot-password", contact)
    grant = post("verify-otp", dict(contact, code=latest_code(), purpose="reset"))
    replacement = secrets.token_hex(16) + "a1"
    post("reset-password", dict(contact, reset_token=grant["reset_token"],
                                new_password=replacement, new_password2=replacement))
    assert post("login", dict(contact, password=replacement))["user"]["role"] == "Seller"


@pytest.mark.django_db
@pytest.mark.parametrize("purpose", ["register", "reset"])
def test_demo_otp_is_local_single_use_and_six_digits(settings, api_client, purpose, mailoutbox):
    settings.OTP_MODE = "demo"
    user = _create_user(is_verified=purpose == "reset")
    data = {"identifier": user.email, "purpose": purpose}
    issued = api_client.post(AUTH+"resend-otp/", data)
    assert "any 6 digits" in issued.json()["message"]
    assert not mailoutbox
    verify = AUTH+"verify-otp/"
    for invalid in ("123", "abc123"):
        assert api_client.post(verify, dict(data, code=invalid)).status_code == 400
    payload = dict(data, code="000007" if purpose == "register" else "987654")
    for remote in ({"REMOTE_ADDR": "192.168.1.9"}, {"HTTP_X_FORWARDED_FOR": "127.0.0.1"}):
        assert api_client.post(verify, payload, **remote).status_code == 400
    settings.DEBUG = False
    assert api_client.post(verify, payload).status_code == 400
    settings.DEBUG = True
    result = api_client.post(verify, payload)
    assert result.status_code == 200
    assert ("access" if purpose == "register" else "reset_token") in result.json()
    assert api_client.post(verify, payload).status_code == 400


@pytest.mark.django_db
@pytest.mark.parametrize("purpose,code", [("register", "000000"), ("reset", "839201")])
def test_phone_demo_otp(settings, api_client, purpose, code, mailoutbox):
    settings.OTP_MODE = "demo"
    settings.PHONE_OTP_DEMO = True
    user = _create_user(is_verified=purpose == "reset")
    data = {"identifier": user.email, "purpose": purpose}
    phone = {"REMOTE_ADDR": "10.27.33.105"}
    issued = api_client.post(AUTH+"resend-otp/", data, **phone)
    assert "any 6 digits" in issued.json()["message"]
    assert not mailoutbox
    verify = AUTH+"verify-otp/"
    payload = dict(data, code=code)
    assert api_client.post(verify, payload, REMOTE_ADDR="8.8.8.8").status_code == 400
    assert api_client.post(verify, payload, HTTP_FORWARDED="for=localhost", **phone).status_code == 400
    assert api_client.post(verify, payload, **phone).status_code == 200
    assert api_client.post(verify, payload, **phone).status_code == 400


@pytest.mark.django_db
def test_api_mode_only_accepts_explicit_provider_success(api_client, settings, monkeypatch):
    from mobile_api import otp_api

    settings.OTP_MODE = "api"
    settings.OTP_API_SEND_URL = "https://provider.invalid/send"
    settings.OTP_API_VERIFY_URL = "https://provider.invalid/verify"
    user = _create_user(is_verified=False)
    data = {"identifier": user.email, "purpose": "register"}
    calls = []
    replies = iter([{"sent": True}, {"verified": "false"}, {"verified": False}, {"verified": True}])

    def post(url, payload):
        calls.append((url, payload))
        return next(replies)

    monkeypatch.setattr(otp_api, "_post", post)
    assert api_client.post(AUTH+"resend-otp/", data).status_code == 200
    for status in (503, 400, 200):
        assert api_client.post(AUTH+"verify-otp/", dict(data, code="019283")).status_code == status
    assert calls[0][0] == settings.OTP_API_SEND_URL
    assert calls[1][0] == settings.OTP_API_VERIFY_URL
    assert calls[0][1]["request_id"] == calls[1][1]["request_id"]
    assert "code" not in calls[0][1] and calls[1][1]["code"] == "019283"


def test_external_feed_recovers_from_timeout(api_client, settings, monkeypatch, tmp_path):
    from mobile_api import x_realtors
    settings.BASE_DIR = tmp_path
    path = "/api/mobile/v1/external/properties/"

    def timeout(*args, **kwargs):
        raise x_realtors.XRealtorsAPIError("Timeout", transient=True)

    monkeypatch.setattr(x_realtors, "_get_json", timeout)
    assert api_client.get(path).status_code == 502
    pages = [{"results": [{"id": 1}], "next": "page2"}, {"results": [{"id": 2}]}]
    monkeypatch.setattr(x_realtors, "_get_json", lambda *args, **kwargs: pages.pop(0))
    live = api_client.get(path)
    assert live["X-Listing-Source"] == "live"
    assert [item["id"] for item in live.json()] == ["xr-1", "xr-2"]
    monkeypatch.setattr(x_realtors, "_get_json", timeout)
    offline = api_client.get(path)
    assert offline["X-Listing-Source"] == "cached"
    assert offline.json() == live.json()
    assert api_client.get(path, {"search": "different"}).status_code == 502
    monkeypatch.setattr(x_realtors, "_get_json", lambda *args, **kwargs: [])
    assert api_client.get(path).json() == []
    monkeypatch.setattr(x_realtors, "_get_json", timeout)
    assert api_client.get(path).status_code == 502


def test_catalogue_preserves_alternates_and_signed_video():
    from mobile_api.x_realtors import _to_mobile_property

    cover = "https://example.com/missing.jpg"
    backup = "https://example.com/alternate.jpg"
    clip = "https://example.com/clip.mp4?token=a%2Fb&expires=456"
    row = _to_mobile_property(dict(featured_image=cover, image_url=backup,
                                   media=[{"uri": cover}, {"video_url": clip}]))
    assert row["media"] == [{"uri": cover, "type": "image"},
                            {"uri": backup, "type": "image"},
                            {"uri": clip, "type": "video"}]


@pytest.mark.django_db
def test_listing_media_upload_and_retrieval(settings, api_client, tmp_path):
    from django.core.files.uploadedfile import SimpleUploadedFile
    from django.views.static import serve
    from django.test import RequestFactory
    from urllib.parse import urlsplit

    settings.MEDIA_ROOT = tmp_path
    api_client.force_authenticate(user=_create_user(role=Profile.Role.SELLER))
    endpoint = "/api/mobile/v1/properties/"
    data = dict(title="Test plot", category="Commercial", location="Pune", area="1",
                area_unit="Acres", price="5000000", image="", status="Active",
                media=[SimpleUploadedFile("cover.jpg", b"photo bytes", "image/jpeg"),
                       SimpleUploadedFile("tour.mp4", b"video bytes", "video/mp4")])
    result = api_client.post(endpoint, data, format="multipart")
    assert result.status_code == 201, result.content
    api_client.force_authenticate(user=None)
    media = api_client.get(endpoint).json()[0]["media"]
    assert [file["type"] for file in media] == ["image", "video"]
    for file, expected in zip(media, [b"photo bytes", b"video bytes"]):
        path = urlsplit(file["url"]).path
        assert path.startswith("/media/")
        response = serve(RequestFactory().get(path), path.removeprefix("/media/"), tmp_path)
        assert b"".join(response.streaming_content) == expected
        response.close()


@pytest.mark.django_db
def test_enquiry_links_to_property_for_both_inboxes(api_client):
    from mobile_api.models import Property

    seller = _create_user(role=Profile.Role.SELLER)
    buyer = _create_user(email="visitor@example.org", phone="")
    plot = Property.objects.create(owner=seller, title="Hill Road", category="Residential",
                                   location="Pune", area=2, price=1000000, status="Active")
    api_client.force_authenticate(user=buyer)
    path = "/api/mobile/v1/enquiries/"
    sent = api_client.post(path, {"property_id": str(plot.id), "message": "Can I visit?"}, format="json")
    assert sent.status_code == 201
    assert sent.json()["property_id"] == str(plot.id)
    for user in (buyer, seller):
        api_client.force_authenticate(user=user)
        row = api_client.get(path).json()[0]
        assert row["property_id"] == str(plot.id)
        assert row["property_title"] == plot.title


@pytest.mark.django_db
def test_chat_participants_history_and_retries(api_client):
    from mobile_api.models import Enquiry, Property

    seller = _create_user(role=Profile.Role.SELLER)
    buyer = _create_user(email="visitor@example.org", phone="")
    other = _create_user(email="unrelated@example.org", phone="")
    plot = Property.objects.create(owner=seller, title="Hill Road", category="Residential",
                                   location="Pune", area=2, price=1000000, status="Active")
    thread = Enquiry.objects.create(property=plot, buyer=buyer, message="First enquiry")
    detail = f"/api/mobile/v1/enquiries/{thread.pk}/"
    path = detail + "messages/"
    payload = {"text": "Can we visit?", "client_id": "buyer-1"}
    assert api_client.get(path).status_code == 401
    api_client.force_authenticate(user=other)
    assert api_client.get(path).status_code == 404
    assert api_client.post(path, payload).status_code == 404
    api_client.force_authenticate(user=buyer)
    assert api_client.post(path, dict(payload, text="  ")).status_code == 400
    sent = api_client.post(path, payload)
    assert sent.status_code == 201 and sent.json()["mine"]
    assert api_client.post(path, payload).json()["id"] == sent.json()["id"]
    assert api_client.post(path, dict(payload, text="changed")).status_code == 409
    api_client.force_authenticate(user=seller)
    assert api_client.patch(detail, {"message": "edited"}, format="json").status_code == 400
    assert not api_client.get(path).json()[0]["mine"]
    assert api_client.post(path, {"text": "Yes, tomorrow", "client_id": "s1"}).status_code == 201
    api_client.force_authenticate(user=buyer)
    replies = api_client.get(path, {"after": sent.json()["id"]}).json()
    assert len(replies) == 1 and not replies[0]["mine"]
    assert len(api_client.get(path).json()) == 2
    inbox = api_client.get(detail).json()
    assert inbox["preview"] == "Yes, tomorrow" and inbox["message"] == "First enquiry"
    assert inbox["status"] == "Responded"


@pytest.mark.django_db
def test_external_buyer_requests(api_client, monkeypatch):
    from django.core.management import call_command
    from mobile_api import catalogue
    monkeypatch.setattr(catalogue, "_read", lambda path: [{"id": "xr-25", "title": "Garden"}])
    base = "/api/mobile/v1/external/"
    enquiries, saved = base + "enquiries/", base + "saved/"
    payload = {"property_id": "xr-25", "message": "Please share details", "response": "forged"}
    assert api_client.post(enquiries, payload).status_code == 401
    buyer = _create_user()
    api_client.force_authenticate(buyer)
    assert api_client.post(enquiries, {**payload, "property_id": "xr-99"}).status_code == 404
    result = api_client.post(enquiries, payload)
    assert result.status_code == 201
    key = result.json()["id"]
    assert result.json()["response"] == ""
    assert api_client.post(enquiries, payload).json()["id"] == key
    assert api_client.post(saved, payload).status_code == 201
    api_client.force_authenticate(_create_user(email="other@example.com", phone="+919876543211"))
    assert api_client.get(enquiries).json() == []
    assert api_client.get(saved).json() == []
    api_client.force_authenticate(_create_user(email="seller@example.com", phone="+919876543212", role=Profile.Role.SELLER))
    assert api_client.post(enquiries, payload).status_code == 403
    call_command("external_enquiries", id=key, reply="Details ready")
    api_client.force_authenticate(buyer)
    assert api_client.get(enquiries).json()[0]["response"] == "Details ready"
    assert api_client.get(saved).json() == [{"property_id": "xr-25"}]
    assert api_client.delete(saved + "?property_id=xr-25").status_code == 204
    assert not api_client.get(saved).json()


@pytest.mark.django_db
@pytest.mark.parametrize("listing_status", ["Active", "Draft"])
def test_residential_photo_upload(settings, api_client, tmp_path, listing_status):
    from django.core.files.uploadedfile import SimpleUploadedFile

    settings.MEDIA_ROOT = tmp_path
    api_client.force_authenticate(user=_create_user(role=Profile.Role.SELLER))
    endpoint = "/api/mobile/v1/properties/"
    photo = SimpleUploadedFile("plot.jpg", b"x" * 5_578_652, "image/jpeg")
    response = api_client.post(endpoint, {
        "title": "Preview test", "category": "Residential", "location": "Gorakhpur",
        "area": "0.5", "area_unit": "Acres", "price": "1000000", "description": "Colony",
        "image": "", "status": listing_status, "media": [photo],
    }, format="multipart", HTTP_X_LISTING_MEDIA_COUNT="1")
    assert response.status_code == 201, response.content
    assert response.json()["status"] == listing_status
    assert response.json()["area"] == "0.50"
    assert len(response.json()["media"]) == 1
    assert next(tmp_path.rglob("plot.jpg")).stat().st_size == photo.size
    api_client.force_authenticate(user=None)
    assert len(api_client.get(endpoint).json()) == int(listing_status == "Active")


@pytest.mark.django_db
def test_truncated_listing_is_not_published(api_client):
    api_client.force_authenticate(user=_create_user(role=Profile.Role.SELLER))
    endpoint = "/api/mobile/v1/properties/"
    response = api_client.post(endpoint, {
        "title": "Incomplete", "category": "Residential", "location": "Gorakhpur",
        "area": "0.5", "price": "1000000", "status": "Active",
    }, format="multipart", HTTP_X_LISTING_MEDIA_COUNT="1")
    assert response.status_code == 400
    assert "media" in response.json()
    assert api_client.get(endpoint + "?mine=true").json() == []


@pytest.mark.django_db
@pytest.mark.parametrize("role", ["Buyer", "Seller"])
def test_optional_profile_photo(api_client, monkeypatch, role):
    from base64 import b64decode
    from io import BytesIO
    from django.core.files.uploadedfile import SimpleUploadedFile
    from PIL import Image

    monkeypatch.setattr("mobile_api.otp.send_otp", lambda *args: None)
    payload = dict(identifier="9876543210", name="Test User", role=role, terms_accepted=True,
                   password="ExamplePass123", password2="ExamplePass123")
    payload["profile_photo"] = SimpleUploadedFile("bad.jpg", b"not a photo", "image/jpeg")
    bad = api_client.post(AUTH+"register/", payload, format="multipart")
    assert bad.status_code == 400 and "profile_photo" in bad.json()
    buffer = BytesIO()
    Image.new("RGB", (450, 320), "green").save(buffer, "PNG")
    payload["profile_photo"] = SimpleUploadedFile("me.png", buffer.getvalue(), "image/png")
    result = api_client.post(AUTH+"register/", payload, format="multipart")
    assert result.status_code == 201, result.content
    assert "profile_photo" not in result.json()
    _, code = issue_otp("+919876543210", OTP.Channel.SMS, OTP.Purpose.REGISTER)
    verification = api_client.post(AUTH+"verify-otp/", dict(identifier="9876543210", code=code, purpose="register"), format="json")
    avatar = verification.json()["user"]["profile_photo"]
    assert avatar.startswith("data:image/jpeg;base64,")
    assert Image.open(BytesIO(b64decode(avatar.split(",")[1]))).size == (256, 256)
    login = api_client.post(AUTH+"login/", dict(identifier="9876543210", password=payload["password"]), format="json")
    assert login.json()["user"]["profile_photo"] == avatar
    api_client.credentials(HTTP_AUTHORIZATION="Bearer " + login.json()["access"])
    assert api_client.get(AUTH+"me/").json()["profile_photo"] == avatar


@pytest.mark.django_db
def test_edit_profile(api_client):
    from io import BytesIO
    from django.core.files.uploadedfile import SimpleUploadedFile
    from PIL import Image

    url = AUTH + "me/"
    assert api_client.patch(url, {"name": "Test"}).status_code in (401, 403)
    user = _create_user()
    api_client.force_authenticate(user=user)
    assert api_client.patch(url, {"name": " "}).status_code == 400
    buffer = BytesIO()
    Image.new("RGB", (64, 64)).save(buffer, "PNG")
    photo = SimpleUploadedFile("me.png", buffer.getvalue(), "image/png")
    result = api_client.patch(url, {"profile_photo": photo, "role": "Seller"}, format="multipart")
    assert result.status_code == 200
    avatar = result.json()["profile_photo"]
    assert avatar.startswith("data:image/jpeg;base64,")
    assert result.json()["role"] == Profile.Role.BUYER
    assert api_client.patch(url, {"name": " Ravi   Kumar "}).json()["profile_photo"] == avatar
    user.refresh_from_db()
    assert user.get_full_name() == "Ravi Kumar"
    assert api_client.patch(url, {"remove_photo": True}, format="json").json()["profile_photo"] == ""
    assert not Profile.objects.get(user=user).profile_photo


@pytest.mark.django_db
def test_contact_uses_signed_in_sender(api_client):
    from mobile_api.models import SupportMessage
    url = "/api/mobile/v1/contact/"
    assert api_client.post(url, {"message": "Help"}).status_code == 401
    user = _create_user()
    api_client.force_authenticate(user=user)
    assert api_client.post(url, {"message": " "}).status_code == 400
    assert api_client.post(url, {"message": " Find an agent ", "sender": 999}).status_code == 201
    assert SupportMessage.objects.get(sender=user).message == "Find an agent"
    from django.core.management import call_command
    from io import StringIO
    output = StringIO()
    call_command("support_inbox", stdout=output)
    assert "Find an agent" in output.getvalue()
    call_command("support_inbox", resolve=SupportMessage.objects.get().pk, stdout=output)
    assert SupportMessage.objects.get().resolved
