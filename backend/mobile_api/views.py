from django.contrib.auth.tokens import default_token_generator
from django.contrib.auth import authenticate
from django.core import signing
from django.db import IntegrityError, transaction
from django.db.models import OuterRef, Q, Subquery
from django.utils import timezone
from django.shortcuts import get_object_or_404
from drf_spectacular.utils import OpenApiResponse, extend_schema, inline_serializer
from rest_framework import serializers as drf_serializers, status, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from .models import Enquiry, EnquiryMessage, OTP, Profile, Property, SavedProperty, SupportMessage
from .otp import OTPError, dispatch_message, find_user_by_identifier, issue_otp, locked_account, verify_otp_code
from .permissions import IsBuyer, IsSeller
from .serializers import (
    CheckIdentifierSerializer,
    EnquirySerializer,
    EnquiryMessageSerializer,
    ForgotPasswordSerializer,
    LoginSerializer,
    PropertySerializer,
    RegisterSerializer,
    ProfileUpdateSerializer,
    ResendOTPSerializer,
    ResetPasswordSerializer,
    SavedPropertySerializer,
    UserSerializer,
    VerifyOTPSerializer,
)
from .catalogue import catalogue
from .x_realtors import XRealtorsAPIError


def _token_response(user):
    refresh = RefreshToken.for_user(user)
    return {
        "user": UserSerializer(user).data,
        "access": str(refresh.access_token),
        "refresh": str(refresh),
    }


def _otp_error_response(error: OTPError, extra=None):
    payload = {"code": error.code, "detail": str(error)}
    if extra:
        payload.update(extra)
    return Response(payload, status=error.status_code)


class HealthView(APIView):
    permission_classes = (AllowAny,)

    @extend_schema(responses={200: inline_serializer(name="Health", fields={
        "status": drf_serializers.CharField(), "service": drf_serializers.CharField(),
    })})
    def get(self, request):
        return Response({"status": "ok", "service": "hhectare-api"})


class XRealtorsPropertyListView(APIView):
    """Read-only proxy for the external property feed; the token stays server-side."""

    permission_classes = (AllowAny,)

    @extend_schema(responses={200: {"type": "array", "items": {"type": "object"}}})
    def get(self, request):
        try:
            rows, stale = catalogue(request.query_params.get("search", ""))
            return Response(rows, headers={"X-Listing-Source": "cached" if stale else "live"})
        except XRealtorsAPIError as error:
            return Response({"detail": str(error)}, status=error.status_code)


class PublicAuthView(APIView):
    authentication_classes = ()
    permission_classes = (AllowAny,)
    throttle_classes = (ScopedRateThrottle,)
    throttle_scope = "auth"


class CheckIdentifierView(PublicAuthView):
    throttle_scope = "check_identifier"

    @extend_schema(
        request=CheckIdentifierSerializer,
        responses={
            200: inline_serializer(
                name="CheckIdentifierResponse",
                fields={
                    "exists": drf_serializers.BooleanField(),
                    "verified": drf_serializers.BooleanField(),
                },
            ),
            400: OpenApiResponse(description="Invalid email or Indian mobile number"),
            429: OpenApiResponse(description="Rate limit exceeded"),
        },
    )
    def post(self, request):
        serializer = CheckIdentifierSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        normalized = serializer.validated_data["normalized_identifier"]
        channel = serializer.validated_data["channel"]
        user = find_user_by_identifier(normalized, channel)
        if not user or not hasattr(user, "profile"):
            return Response({"exists": False, "verified": False})
        return Response({"exists": True, "verified": bool(user.profile.is_verified)})


class RegisterView(PublicAuthView):

    @extend_schema(
        request=RegisterSerializer,
        responses={
            503: OpenApiResponse(description="Delivery unavailable"),
            429: OpenApiResponse(description="Rate limited or locked"),
            201: inline_serializer(
                name="RegisterResponse",
                fields={
                    "message": drf_serializers.CharField(),
                    "identifier": drf_serializers.CharField(),
                    "channel": drf_serializers.CharField(),
                    "requires_verification": drf_serializers.BooleanField(),
                },
            ),
            400: OpenApiResponse(description="Validation error"),
        },
    )
    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        primary_identifier = serializer.validated_data["primary_identifier"]
        primary_channel = serializer.validated_data["primary_channel"]
        try:
            with transaction.atomic():
                serializer.save()
                issue_otp(primary_identifier, primary_channel, OTP.Purpose.REGISTER, request=request)
        except IntegrityError:
            return Response({"detail": "Email or mobile number already registered."}, status=400)
        except OTPError as error:
            return _otp_error_response(error)

        payload = {
            "message": dispatch_message(request, "Verification code sent."),
            "identifier": primary_identifier,
            "channel": primary_channel,
            "requires_verification": True,
        }
        return Response(payload, status=status.HTTP_201_CREATED)


class LoginView(PublicAuthView):

    @extend_schema(
        request=LoginSerializer,
        responses={
            503: OpenApiResponse(description="Delivery unavailable"),
            400: OpenApiResponse(description="Invalid request or verification channel"),
            429: OpenApiResponse(description="Rate limited or locked"),
            200: inline_serializer(
                name="AuthSessionResponse",
                fields={
                    "user": UserSerializer(),
                    "access": drf_serializers.CharField(),
                    "refresh": drf_serializers.CharField(),
                },
            ),
            401: OpenApiResponse(description="Invalid credentials"),
            403: OpenApiResponse(description="Account is unverified; fresh OTP sent"),
        },
    )
    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        normalized = serializer.validated_data["normalized_identifier"]
        channel = serializer.validated_data["channel"]
        password = serializer.validated_data["password"]

        lookup_user = find_user_by_identifier(normalized, channel)
        username = lookup_user.username if lookup_user else ""
        user = authenticate(request, username=username, password=password) if username else None
        if not user:
            return Response({"detail": "Email/mobile number or password is incorrect."}, status=401)
        if not hasattr(user, "profile"):
            return Response({"detail": "This account is not configured for Hhectare."}, status=401)

        if not user.profile.is_verified:
            try:
                issue_otp(normalized, channel, OTP.Purpose.REGISTER, request=request)
            except OTPError as error:
                return _otp_error_response(error, {"identifier": normalized, "channel": channel})
            payload = {
                "code": "unverified",
                "detail": dispatch_message(request, "Your account is not verified yet. A fresh verification code has been sent."),
                "identifier": normalized,
                "channel": channel,
            }
            return Response(payload, status=status.HTTP_403_FORBIDDEN)

        return Response(_token_response(user))


class VerifyOTPView(PublicAuthView):

    @extend_schema(
        request=VerifyOTPSerializer,
        responses={
            200: inline_serializer(
                name="VerifyOTPResponse",
                fields={
                    "user": UserSerializer(required=False),
                    "access": drf_serializers.CharField(required=False),
                    "refresh": drf_serializers.CharField(required=False),
                    "verified": drf_serializers.BooleanField(required=False),
                    "identifier": drf_serializers.CharField(required=False),
                    "reset_token": drf_serializers.CharField(required=False),
                },
            ),
            503: OpenApiResponse(description='Verification service unavailable'),
            400: OpenApiResponse(description='Invalid or expired OTP'),
            404: OpenApiResponse(description="Account not found"),
            429: OpenApiResponse(description="Verification locked after too many attempts"),
        },
    )
    @transaction.atomic
    def post(self, request):
        serializer = VerifyOTPSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        normalized = serializer.validated_data["normalized_identifier"]
        channel = serializer.validated_data["channel"]
        code = serializer.validated_data["code"]
        purpose = serializer.validated_data["purpose"]

        try:
            user = locked_account(normalized, channel, purpose)
            otp = verify_otp_code(user, normalized, code, purpose, request=request)
        except OTPError as error:
            return _otp_error_response(error)

        if purpose == OTP.Purpose.REGISTER:
            if not user.profile.is_verified:
                user.profile.is_verified = True
                user.profile.save(update_fields=["is_verified"])
            return Response(_token_response(user))

        reset_token = signing.dumps(
            {"identifier": normalized, "otp_id": str(otp.id),
             "password_state": default_token_generator.make_token(user)},
            salt="hhectare-password-reset",
        )
        return Response(
            {
                "verified": True,
                "identifier": normalized,
                "reset_token": reset_token,
            }
        )


class ResendOTPView(PublicAuthView):

    @extend_schema(
        request=ResendOTPSerializer,
        responses={
            503: OpenApiResponse(description="Delivery unavailable"),
            400: OpenApiResponse(description="Invalid request or verification channel"),
            200: inline_serializer(
                name="ResendOTPResponse",
                fields={
                    "message": drf_serializers.CharField(),
                    "identifier": drf_serializers.CharField(),
                    "channel": drf_serializers.CharField(),
                },
            ),
            404: OpenApiResponse(description="Account not found"),
            429: OpenApiResponse(description="Resend rate limit exceeded or locked"),
        },
    )
    def post(self, request):
        serializer = ResendOTPSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        normalized = serializer.validated_data["normalized_identifier"]
        channel = serializer.validated_data["channel"]
        purpose = serializer.validated_data["purpose"]

        try:
            issue_otp(normalized, channel, purpose, is_resend=True, request=request)
        except OTPError as error:
            return _otp_error_response(error)

        payload = {
            "message": dispatch_message(request, "A new verification code has been sent."),
            "identifier": normalized,
            "channel": channel,
        }
        return Response(payload)


class ForgotPasswordView(PublicAuthView):

    @extend_schema(
        request=ForgotPasswordSerializer,
        responses={
            503: OpenApiResponse(description="Delivery unavailable"),
            400: OpenApiResponse(description="Invalid request or verification channel"),
            200: inline_serializer(
                name="ForgotPasswordResponse",
                fields={
                    "message": drf_serializers.CharField(),
                    "identifier": drf_serializers.CharField(),
                    "channel": drf_serializers.CharField(),
                },
            ),
            404: OpenApiResponse(description="Account not found"),
            429: OpenApiResponse(description="Rate limit exceeded or locked"),
        },
    )
    def post(self, request):
        serializer = ForgotPasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        normalized = serializer.validated_data["normalized_identifier"]
        channel = serializer.validated_data["channel"]

        try:
            issue_otp(normalized, channel, OTP.Purpose.RESET, request=request)
        except OTPError as error:
            return _otp_error_response(error)

        payload = {
            "message": dispatch_message(request, "Password reset verification code sent."),
            "identifier": normalized,
            "channel": channel,
        }
        return Response(payload)


class ResetPasswordView(PublicAuthView):

    @extend_schema(
        request=ResetPasswordSerializer,
        responses={
            429: OpenApiResponse(description="Rate limited or locked"),
            200: inline_serializer(
                name="ResetPasswordResponse",
                fields={"message": drf_serializers.CharField()},
            ),
            400: OpenApiResponse(description="Invalid or expired reset token / password"),
        },
    )
    @transaction.atomic
    def post(self, request):
        serializer = ResetPasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        normalized = serializer.validated_data["normalized_identifier"]
        channel = serializer.validated_data["channel"]
        reset_token = serializer.validated_data["reset_token"]
        new_password = serializer.validated_data["new_password"]

        try:
            token_data = signing.loads(reset_token, salt="hhectare-password-reset", max_age=600)
        except signing.BadSignature:
            return Response(
                {"detail": "Password reset session expired. Please verify a new OTP."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if token_data.get("identifier") != normalized:
            return Response(
                {"detail": "Reset token does not match this account."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            user = locked_account(normalized, channel, OTP.Purpose.RESET)
        except OTPError as error:
            return _otp_error_response(error)
        user.refresh_from_db()
        valid = OTP.objects.filter(
            id=token_data.get("otp_id"), user=user, identifier=normalized,
            purpose=OTP.Purpose.RESET, consumed_at__isnull=False,
        ).exists()
        if not valid or not default_token_generator.check_token(user, token_data.get("password_state")):
            return Response({"detail": "Invalid or already used reset token."}, status=400)

        user.set_password(new_password)
        user.save(update_fields=["password"])
        OTP.objects.filter(user=user, consumed_at=None).update(consumed_at=timezone.now())

        return Response({"message": "Password updated successfully. You can now log in."})


class CurrentUserView(APIView):
    permission_classes = (IsAuthenticated,)

    @extend_schema(responses={200: UserSerializer, 401: OpenApiResponse(description="Invalid session")})
    def get(self, request):
        return Response(UserSerializer(request.user).data)


    @extend_schema(request=ProfileUpdateSerializer, responses={200: UserSerializer})
    @transaction.atomic
    def patch(self, request):
        serializer = ProfileUpdateSerializer(data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        changes = serializer.validated_data
        user = request.user
        if "name" in changes:
            user.first_name, _, user.last_name = changes["name"].partition(" ")
            user.save(update_fields=["first_name", "last_name"])
        if "profile_photo" in changes or changes.get("remove_photo"):
            profile = user.profile
            profile.profile_photo = changes.get("profile_photo", "")
            profile.save(update_fields=["profile_photo"])
        return Response(UserSerializer(user).data)


class PropertyViewSet(viewsets.ModelViewSet):
    serializer_class = PropertySerializer

    def get_permissions(self):
        if self.action in ("list", "retrieve"):
            return (AllowAny(),)
        return (IsAuthenticated(), IsSeller())

    def get_queryset(self):
        queryset = Property.objects.select_related("owner", "owner__profile").prefetch_related("media").filter(status=Property.Status.ACTIVE)
        user = self.request.user
        # TODO: Separate Agent property visibility rules once Agent workflows are built.
        if user.is_authenticated and getattr(getattr(user, "profile", None), "role", None) in (
            Profile.Role.SELLER,
            Profile.Role.AGENT,
        ):
            queryset = Property.objects.select_related("owner", "owner__profile").prefetch_related("media").filter(Q(status=Property.Status.ACTIVE) | Q(owner=user))
        params = self.request.query_params
        if params.get("mine") == "true":
            queryset = queryset.filter(owner=user) if user.is_authenticated else queryset.none()
        if category := params.get("category"):
            queryset = queryset.filter(category=category)
        if location := params.get("location"):
            queryset = queryset.filter(location__icontains=location)
        if search := params.get("search"):
            queryset = queryset.filter(Q(title__icontains=search) | Q(location__icontains=search) | Q(category__icontains=search))
        if params.get("verified") == "true":
            queryset = queryset.filter(verified=True)
        if min_price := params.get("min_price"):
            queryset = queryset.filter(price__gte=min_price)
        if max_price := params.get("max_price"):
            queryset = queryset.filter(price__lte=max_price)
        return queryset.order_by("-created_at")

    def create(self, request, *args, **kwargs):
        media_files = request.FILES.getlist("media")
        # A truncated multipart request can contain valid fields but no complete files.
        expected = request.headers.get("X-Listing-Media-Count")
        if expected is not None and expected != str(len(media_files)):
            return Response({"media": "Upload incomplete. Please retry with all selected photos and videos."},
                            status=status.HTTP_400_BAD_REQUEST)
        if len(media_files) > 10:
            return Response({"media": "Choose no more than 10 photos or videos."}, status=status.HTTP_400_BAD_REQUEST)
        for uploaded_file in media_files:
            if not (uploaded_file.content_type or "").startswith(("image/", "video/")):
                return Response({"media": f"{uploaded_file.name} is not an image or video."}, status=status.HTTP_400_BAD_REQUEST)
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        with transaction.atomic():
            serializer.save(owner=request.user, media_files=media_files)
        headers = self.get_success_headers(serializer.data)
        return Response(serializer.data, status=status.HTTP_201_CREATED, headers=headers)

    def perform_update(self, serializer):
        if serializer.instance.owner_id != self.request.user.id:
            raise PermissionDenied("You can only edit your own listings.")
        serializer.save()

    def perform_destroy(self, instance):
        if instance.owner_id != self.request.user.id:
            raise PermissionDenied("You can only remove your own listings.")
        instance.delete()


class SavedPropertyListView(APIView):
    permission_classes = (IsAuthenticated, IsBuyer)

    @extend_schema(responses={200: SavedPropertySerializer(many=True)})
    def get(self, request):
        saved = SavedProperty.objects.filter(buyer=request.user).select_related("property", "property__owner")
        return Response(SavedPropertySerializer(saved, many=True).data)

    @extend_schema(request=inline_serializer(name="SaveProperty", fields={
        "property_id": drf_serializers.UUIDField(),
    }), responses={201: SavedPropertySerializer})
    def post(self, request):
        property_obj = get_object_or_404(Property, pk=request.data.get("property_id"), status=Property.Status.ACTIVE)
        saved, _ = SavedProperty.objects.get_or_create(buyer=request.user, property=property_obj)
        return Response(SavedPropertySerializer(saved).data, status=status.HTTP_201_CREATED)


class SavedPropertyDetailView(APIView):
    permission_classes = (IsAuthenticated, IsBuyer)

    @extend_schema(responses={204: None})
    def delete(self, request, property_id):
        saved = get_object_or_404(SavedProperty, buyer=request.user, property_id=property_id)
        saved.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class EnquiryViewSet(viewsets.ModelViewSet):
    serializer_class = EnquirySerializer
    http_method_names = ("get", "post", "patch", "head", "options")

    def get_permissions(self):
        if self.action == "create":
            return (IsAuthenticated(), IsBuyer())
        return (IsAuthenticated(),)

    def get_queryset(self):
        user = self.request.user
        role = getattr(getattr(user, "profile", None), "role", None)
        latest = EnquiryMessage.objects.filter(enquiry_id=OuterRef("pk")).order_by("-id")
        queryset = Enquiry.objects.select_related("buyer", "property", "property__owner").annotate(
            last_text=Subquery(latest.values("text")[:1])
        ).order_by("-updated_at")
        # TODO: Split Agent/Investor enquiry views once dedicated dashboards exist.
        if role in (Profile.Role.SELLER, Profile.Role.AGENT):
            return queryset.filter(property__owner=user)
        if role in (Profile.Role.BUYER, Profile.Role.INVESTOR):
            return queryset.filter(buyer=user)
        return queryset.none()

    def perform_update(self, serializer):
        if self.request.user.profile.role not in (Profile.Role.SELLER, Profile.Role.AGENT):
            raise PermissionDenied("Only the seller can update enquiry status.")
        if serializer.instance.property.owner_id != self.request.user.id:
            raise PermissionDenied("You can only update enquiries for your own listings.")
        serializer.save()



    @action(detail=True, methods=["get", "post"], serializer_class=EnquiryMessageSerializer)
    def messages(self, request, pk=None):
        enquiry = self.get_object()
        if request.method == "GET":
            cursor = drf_serializers.IntegerField(min_value=0, max_value=2**63 - 1).run_validation(
                request.query_params.get("after", 0)
            )
            replies = enquiry.replies.filter(id__gt=cursor)[:100]
            return Response(self.get_serializer(replies, many=True).data)

        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        payload = serializer.validated_data
        with transaction.atomic():
            reply, created = enquiry.replies.get_or_create(
                sender=request.user, client_id=payload["client_id"], defaults={"text": payload["text"]}
            )
            if reply.text != payload["text"]:
                return Response({"detail": "Message ID already used."}, status=409)
            if created:
                thread = Enquiry.objects.filter(pk=enquiry.pk)
                thread.update(updated_at=reply.created_at)
                if request.user.pk == enquiry.property.owner_id:
                    thread.filter(status=Enquiry.Status.PENDING).update(status=Enquiry.Status.RESPONDED)
        return Response(self.get_serializer(reply).data, status=201 if created else 200)


class ContactInput(drf_serializers.Serializer):
    message = drf_serializers.CharField(max_length=2000)


class ContactView(APIView):
    permission_classes = (IsAuthenticated,)

    @extend_schema(request=ContactInput, responses={201: None})
    def post(self, request):
        form = ContactInput(data=request.data)
        form.is_valid(raise_exception=True)
        SupportMessage.objects.create(sender=request.user, message=form.validated_data["message"])
        return Response(status=status.HTTP_201_CREATED)
