from datetime import timedelta
from ipaddress import ip_address, ip_network
import math
import re
import secrets

from django.conf import settings
from django.contrib.auth import get_user_model
from django.contrib.auth.hashers import check_password, make_password
from django.core.exceptions import ValidationError as DjangoValidationError
from django.core.mail import send_mail
from django.core.validators import validate_email
from django.db import transaction
from django.utils import timezone
from rest_framework import serializers

from . import otp_api
from .models import OTP, Profile


User = get_user_model()

OTP_EXPIRY_MINUTES = 10
OTP_MAX_ATTEMPTS = 5
OTP_LOCKOUT_MINUTES = 15
OTP_MAX_RESENDS_PER_HOUR = 3


class OTPError(Exception):
    def __init__(self, message, status_code=400, code="otp_error"):
        self.status_code = status_code
        self.code = code
        super().__init__(message)


def normalize_indian_phone(raw_value: str) -> str:
    digits = re.sub(r"[\s()-]", "", raw_value or "")
    if not re.fullmatch(r"(?:\+?91|0)?[6-9][0-9]{9}", digits):
        raise serializers.ValidationError("Enter a valid Indian mobile number.")
    return "+91" + digits[-10:]


def normalize_identifier(raw_value: str) -> tuple[str, str]:
    value = str(raw_value or "").strip()
    if not value:
        raise serializers.ValidationError({"identifier": "Enter an email or mobile number."})
    if "@" in value:
        email = value.lower()
        try:
            if email.endswith("@phone.hhectare.local") or "." not in email.rsplit("@", 1)[1]:
                raise DjangoValidationError("Invalid email")
            validate_email(email)
        except DjangoValidationError:
            raise serializers.ValidationError({"identifier": "Enter a valid email address."}) from None
        return email, OTP.Channel.EMAIL
    try:
        phone = normalize_indian_phone(value)
    except serializers.ValidationError as exc:
        raise serializers.ValidationError({"identifier": exc.detail}) from None
    return phone, OTP.Channel.SMS


def find_user_by_identifier(normalized_identifier: str, channel: str):
    if channel == OTP.Channel.EMAIL:
        return User.objects.select_related("profile").filter(email__iexact=normalized_identifier).first()
    raw_10 = normalized_identifier.removeprefix("+91")
    profile = (
        Profile.objects.select_related("user")
        .filter(phone__in=[normalized_identifier, raw_10])
        .first()
    )
    return profile.user if profile else None


def send_otp(identifier: str, channel: str, code: str) -> None:
    unavailable = OTPError("Code delivery unavailable. Please try again later.", 503, "provider_unavailable")
    if channel == OTP.Channel.SMS:
        if not settings.DEBUG or settings.OTP_SMS_PROVIDER != "console":
            raise unavailable
        print(f"[Hhectare development SMS] {identifier} | Code: {code}", flush=True)
        return

    if not settings.DEBUG and (
        settings.OTP_EMAIL_PROVIDER != "smtp"
        or settings.MAILERS["default"]["BACKEND"] != "django.core.mail.backends.smtp.EmailBackend"
    ):
        raise unavailable
    try:
        sent = send_mail(
            "Your Hhectare verification code",
            f"Your Hhectare OTP code is {code}. It is valid for {OTP_EXPIRY_MINUTES} minutes.",
            settings.DEFAULT_FROM_EMAIL,
            [identifier],
        )
    except Exception:
        # Provider exceptions may include the message body.
        raise unavailable from None
    if not sent:
        raise unavailable


def locked_account(identifier, channel, purpose):
    user = find_user_by_identifier(identifier, channel)
    if not user or not user.is_active or not hasattr(user, "profile"):
        raise OTPError("Account not found.", 404, "account_missing")
    profile = Profile.objects.select_for_update().get(user=user)
    if profile.primary_channel and profile.primary_channel != channel:
        raise OTPError("Use your original registration email or number for verification.", 400, "primary_required")
    if profile.is_verified != (purpose == OTP.Purpose.RESET):
        raise OTPError("This verification step is unavailable. Start again.", 400, "invalid_purpose")
    user.profile = profile
    return user


def check_lock(identifier, now):
    active_lock = (
        OTP.objects.filter(identifier=identifier, locked_until__gt=now)
        .order_by("-locked_until")
        .first()
    )
    if active_lock:
        minutes = max(1, math.ceil((active_lock.locked_until - now).total_seconds() / 60))
        raise OTPError(
            f"Too many incorrect OTP attempts. Try again in {minutes} minute(s).",
            status_code=429,
            code="otp_locked",
        )


_PRIVATE_NETWORKS = tuple(map(ip_network, ("10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16")))


def _demo_client(address):
    if address in {"127.0.0.1", "::1"}:
        return True
    if not getattr(settings, "PHONE_OTP_DEMO", False):
        return False
    try:
        client = ip_address(address)
    except ValueError:
        return False
    return any(client in network for network in _PRIVATE_NETWORKS)


def otp_mode(request=None):
    if settings.OTP_MODE == "demo":
        meta = request.META if request is not None else {}
        if (settings.DEBUG and _demo_client(meta.get("REMOTE_ADDR"))
                and not any(key in meta for key in ("HTTP_X_FORWARDED_FOR", "HTTP_FORWARDED", "HTTP_X_REAL_IP"))):
            return "demo"
        return "builtin"
    if settings.OTP_MODE not in {"builtin", "api"}:
        raise OTPError("Invalid OTP configuration.", 503, "provider_unavailable")
    return settings.OTP_MODE


def dispatch_message(request, message):
    if otp_mode(request) == "demo":
        return "Demo mode: enter any 6 digits. No message was sent."
    return message


def _matches(otp, code, request):
    mode = otp_mode(request)
    # Never reinterpret an existing challenge after a configuration change.
    if mode == "demo":
        return otp.code_hash == "!demo"
    if mode == "api":
        try:
            return otp.code_hash == "!api" and otp_api.verify(otp, code)
        except otp_api.ProviderUnavailable:
            raise OTPError("Verification service unavailable.", 503, "provider_unavailable") from None
    return check_password(code, otp.code_hash)


@transaction.atomic
def issue_otp(identifier: str, channel: str, purpose: str, *, is_resend: bool = False, request=None) -> tuple[OTP, str]:
    user = locked_account(identifier, channel, purpose)
    now = timezone.now()
    check_lock(identifier, now)
    history = OTP.objects.filter(identifier=identifier, purpose=purpose)
    recent = history.filter(created_at__gt=now - timedelta(hours=1))
    # Repeated forgot-password and login requests also count as resends.
    is_resend = is_resend or recent.exists()
    if is_resend and recent.filter(is_resend=True).count() >= OTP_MAX_RESENDS_PER_HOUR:
        raise OTPError(
            "Maximum OTP resend limit reached (3 per hour). Please try again later.",
            status_code=429,
            code="otp_rate_limited",
        )

    active = history.filter(consumed_at=None)
    attempts = active.filter(expires_at__gt=now).values_list("attempts", flat=True).first() or 0
    active.update(consumed_at=now)

    mode = otp_mode(request)
    code = f"{secrets.randbelow(1_000_000):06d}" if mode == "builtin" else ""
    otp = OTP.objects.create(
        user=user, attempts=attempts, is_resend=is_resend,
        identifier=identifier,
        channel=channel,
        # Django's unusable-password prefix marks challenges without a local secret.
        code_hash=make_password(code) if code else f"!{mode}",
        purpose=purpose,
        expires_at=now + timedelta(minutes=OTP_EXPIRY_MINUTES),
    )
    if mode == "builtin":
        send_otp(identifier, channel, code)
    elif mode == "api":
        try:
            otp_api.send(otp)
        except otp_api.ProviderUnavailable:
            raise OTPError("Code delivery unavailable.", 503, "provider_unavailable") from None
    return otp, code


def verify_otp_code(user, identifier: str, code: str, purpose: str, *, request=None) -> OTP:
    # The caller catches OTPError inside its transaction so failed attempts commit.
    now = timezone.now()
    cleaned_code = re.sub(r"\s+", "", str(code or ""))
    if not re.fullmatch(r"[0-9]{6}", cleaned_code):
        raise OTPError("Enter the 6-digit verification code.", status_code=400, code="invalid_code_format")

    check_lock(identifier, now)
    otp = OTP.objects.select_for_update().filter(
        identifier=identifier, user=user, purpose=purpose, consumed_at=None
    ).first()
    if not otp:
        raise OTPError(
            "No active verification code found. Please request a new OTP.",
            status_code=400,
            code="otp_not_found",
        )

    if otp.expires_at <= now:
        otp.consumed_at = now
        otp.save(update_fields=["consumed_at"])
        raise OTPError(
            "This OTP has expired. Please request a new one.",
            status_code=400,
            code="otp_expired",
        )

    if not _matches(otp, cleaned_code, request):
        otp.attempts += 1
        if otp.attempts >= OTP_MAX_ATTEMPTS:
            otp.locked_until = now + timedelta(minutes=OTP_LOCKOUT_MINUTES)
            otp.consumed_at = now
            otp.save(update_fields=["attempts", "locked_until", "consumed_at"])
            raise OTPError(
                f"Too many incorrect attempts. Verification locked for {OTP_LOCKOUT_MINUTES} minutes.",
                status_code=429,
                code="otp_locked",
            )
        otp.save(update_fields=["attempts"])
        remaining = OTP_MAX_ATTEMPTS - otp.attempts
        raise OTPError(
            f"Invalid OTP. {remaining} attempt(s) remaining.",
            status_code=400,
            code="otp_invalid",
        )

    otp.consumed_at = now
    otp.save(update_fields=["consumed_at"])
    return otp
