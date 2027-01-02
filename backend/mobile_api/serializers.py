from base64 import b64encode
from io import BytesIO

from PIL import Image, ImageOps
from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework_simplejwt.serializers import TokenRefreshSerializer
import re
from rest_framework import serializers

from .models import Enquiry, EnquiryMessage, OTP, Profile, Property, PropertyMedia, SavedProperty
from .otp import normalize_identifier, normalize_indian_phone

User = get_user_model()


def _validate_strong_password(value: str) -> str:
    if len(value) < 8 or not re.search(r"[A-Za-z]", value) or not re.search(r"\d", value):
        raise serializers.ValidationError(
            "Password must be at least 8 characters and include at least 1 letter and 1 number."
        )
    validate_password(value)
    return value


class SessionRefreshSerializer(TokenRefreshSerializer):
    def validate(self, attrs):
        # Apply the same password-change and active-user checks as access tokens.
        JWTAuthentication().get_user(self.token_class(attrs["refresh"]))
        return super().validate(attrs)


class UserSerializer(serializers.ModelSerializer):
    profile_photo = serializers.CharField(source="profile.profile_photo", read_only=True)
    name = serializers.SerializerMethodField()
    role = serializers.CharField(source="profile.role", read_only=True)
    phone = serializers.CharField(source="profile.phone", read_only=True)
    is_verified = serializers.BooleanField(source="profile.is_verified", read_only=True)
    agency_name = serializers.CharField(source="profile.agency_name", read_only=True)
    rera_number = serializers.CharField(source="profile.rera_number", read_only=True)

    class Meta:
        model = User
        fields = ("id", "email", "name", "profile_photo", "role", "phone", "is_verified", "agency_name", "rera_number")

    def get_name(self, user) -> str:
        return user.get_full_name() or user.username


class CheckIdentifierSerializer(serializers.Serializer):
    identifier = serializers.CharField(max_length=255)

    def validate(self, attrs):
        normalized, channel = normalize_identifier(attrs.get("identifier", ""))
        attrs["normalized_identifier"] = normalized
        attrs["channel"] = channel
        return attrs


class ProfileFields(serializers.Serializer):
    profile_photo = serializers.ImageField(required=False, write_only=True)
    name = serializers.CharField(max_length=150)

    def validate_profile_photo(self, value):
        if value.size > 5 * 1024 * 1024:
            raise serializers.ValidationError("Choose a profile photo smaller than 5 MB.")
        try:
            value.seek(0)
            with Image.open(value) as image:
                if image.width * image.height > 16_000_000:
                    raise serializers.ValidationError("Choose a lower resolution profile photo.")
                avatar = ImageOps.fit(ImageOps.exif_transpose(image).convert("RGB"), (256, 256))
                output = BytesIO()
                avatar.save(output, "JPEG", quality=85, optimize=True)
                return "data:image/jpeg;base64," + b64encode(output.getvalue()).decode("ascii")
        except (OSError, ValueError, Image.DecompressionBombError) as error:
            raise serializers.ValidationError("Choose a valid profile photo.") from error

    def validate_name(self, value):
        cleaned = " ".join(value.split())
        if len(cleaned) < 2:
            raise serializers.ValidationError("Full name must be at least 2 characters.")
        return cleaned

class ProfileUpdateSerializer(ProfileFields):
    remove_photo = serializers.BooleanField(required=False)

    def validate(self, attrs):
        if attrs.get("remove_photo") and "profile_photo" in attrs:
            raise serializers.ValidationError("Choose either a photo or removal.")
        if not attrs:
            raise serializers.ValidationError("No profile changes provided.")
        return attrs


class RegisterSerializer(ProfileFields):
    terms_accepted = serializers.BooleanField()
    identifier = serializers.CharField(max_length=255, required=False, allow_blank=True)
    email = serializers.EmailField(required=False, allow_blank=True)
    phone = serializers.CharField(max_length=20, required=False, allow_blank=True)
    password = serializers.CharField(trim_whitespace=False, write_only=True, min_length=8)
    password2 = serializers.CharField(trim_whitespace=False, write_only=True, min_length=8)
    role = serializers.ChoiceField(choices=Profile.Role.choices, default=Profile.Role.BUYER)
    agency_name = serializers.CharField(max_length=140, required=False, allow_blank=True)
    rera_number = serializers.CharField(max_length=64, required=False, allow_blank=True)

    def validate_password(self, value):
        return _validate_strong_password(value)

    def validate(self, attrs):
        if not attrs["terms_accepted"]:
            raise serializers.ValidationError({"terms_accepted": "Accept the Terms & Privacy Policy."})
        raw_email = attrs.get("email", "").lower()
        raw_phone = attrs.get("phone", "")
        primary_identifier, primary_channel = normalize_identifier(attrs.get("identifier") or raw_email or raw_phone)
        normalized_phone = normalize_indian_phone(raw_phone) if raw_phone else ""
        if primary_channel == OTP.Channel.EMAIL:
            if raw_email and raw_email != primary_identifier:
                raise serializers.ValidationError({"email": "Email must match the identifier."})
            raw_email = primary_identifier
        else:
            if normalized_phone and normalized_phone != primary_identifier:
                raise serializers.ValidationError({"phone": "Mobile number must match the identifier."})
            normalized_phone = primary_identifier

        if normalized_phone:
            raw_10 = normalized_phone.removeprefix("+91")
            if Profile.objects.filter(phone__in=[normalized_phone, raw_10]).exists():
                raise serializers.ValidationError({"phone": "An account with this mobile number already exists."})

        if raw_email and User.objects.filter(email__iexact=raw_email).exists():
            raise serializers.ValidationError({"email": "An account with this email already exists."})

        if attrs.get("password") != attrs.get("password2"):
            raise serializers.ValidationError({"password2": "Passwords do not match."})

        username = raw_email or normalized_phone
        if len(username) > 150 or User.objects.filter(username__iexact=username).exists():
            raise serializers.ValidationError({"identifier": "Identifier already taken or longer than 150 characters."})

        attrs["email"] = raw_email
        attrs["phone"] = normalized_phone
        attrs["primary_identifier"] = primary_identifier
        attrs["primary_channel"] = primary_channel
        return attrs

    def create(self, validated_data):
        name = validated_data["name"].strip()
        password = validated_data["password"]
        role = validated_data.get("role", Profile.Role.BUYER)
        phone = validated_data.get("phone", "")
        email = validated_data["email"]
        agency_name = validated_data.get("agency_name", "").strip()
        rera_number = validated_data.get("rera_number", "").strip()

        first_name, _, last_name = name.partition(" ")
        user = User.objects.create_user(
            username=email or phone,
            email=email,
            password=password,
            first_name=first_name,
            last_name=last_name,
        )
        Profile.objects.create(
            user=user,
            role=role,
            phone=phone,
            is_verified=False,
            primary_channel=validated_data["primary_channel"],
            profile_photo=validated_data.get("profile_photo", ""),
            agency_name=agency_name if role == Profile.Role.AGENT else "",
            rera_number=rera_number if role == Profile.Role.AGENT else "",
        )
        return user


class LoginSerializer(serializers.Serializer):
    identifier = serializers.CharField(max_length=255, required=False, allow_blank=True)
    email = serializers.CharField(max_length=255, required=False, allow_blank=True)
    password = serializers.CharField(trim_whitespace=False, write_only=True)

    def validate(self, attrs):
        raw = attrs.get("identifier") or attrs.get("email") or ""
        normalized, channel = normalize_identifier(raw)
        attrs["normalized_identifier"] = normalized
        attrs["channel"] = channel
        return attrs


class VerifyOTPSerializer(serializers.Serializer):
    identifier = serializers.CharField(max_length=255)
    code = serializers.CharField(max_length=12)
    purpose = serializers.ChoiceField(choices=OTP.Purpose.choices, default=OTP.Purpose.REGISTER)

    def validate(self, attrs):
        normalized, channel = normalize_identifier(attrs.get("identifier", ""))
        attrs["normalized_identifier"] = normalized
        attrs["channel"] = channel
        return attrs


class ResendOTPSerializer(serializers.Serializer):
    identifier = serializers.CharField(max_length=255)
    purpose = serializers.ChoiceField(choices=OTP.Purpose.choices, default=OTP.Purpose.REGISTER)

    def validate(self, attrs):
        normalized, channel = normalize_identifier(attrs.get("identifier", ""))
        attrs["normalized_identifier"] = normalized
        attrs["channel"] = channel
        return attrs


class ForgotPasswordSerializer(serializers.Serializer):
    identifier = serializers.CharField(max_length=255)

    def validate(self, attrs):
        normalized, channel = normalize_identifier(attrs.get("identifier", ""))
        attrs["normalized_identifier"] = normalized
        attrs["channel"] = channel
        return attrs


class ResetPasswordSerializer(serializers.Serializer):
    identifier = serializers.CharField(max_length=255)
    reset_token = serializers.CharField()
    new_password = serializers.CharField(trim_whitespace=False, write_only=True, min_length=8)
    new_password2 = serializers.CharField(trim_whitespace=False, write_only=True, min_length=8)

    def validate_new_password(self, value):
        return _validate_strong_password(value)

    def validate(self, attrs):
        normalized, channel = normalize_identifier(attrs.get("identifier", ""))
        attrs["normalized_identifier"] = normalized
        attrs["channel"] = channel
        if attrs.get("new_password") != attrs.get("new_password2"):
            raise serializers.ValidationError({"new_password2": "Passwords do not match."})
        return attrs


class PropertyMediaSerializer(serializers.ModelSerializer):
    url = serializers.SerializerMethodField()
    type = serializers.CharField(source="media_type", read_only=True)

    class Meta:
        model = PropertyMedia
        fields = ("url", "type", "position")

    def get_url(self, obj) -> str:
        request = self.context.get("request")
        url = obj.file.url
        return request.build_absolute_uri(url) if request else url


class PropertySerializer(serializers.ModelSerializer):
    agent_listing = serializers.SerializerMethodField()

    def get_agent_listing(self, obj) -> bool:
        return getattr(getattr(obj.owner, "profile", None), "role", None) == Profile.Role.AGENT

    seller = serializers.SerializerMethodField()
    area = serializers.DecimalField(max_digits=12, decimal_places=2)
    status = serializers.ChoiceField(choices=Property.Status.choices, required=False, default=Property.Status.ACTIVE)
    verified = serializers.BooleanField(read_only=True)
    media = PropertyMediaSerializer(many=True, read_only=True)

    class Meta:
        model = Property
        fields = ("id", "title", "category", "location", "district", "area", "area_unit", "price", "image", "media", "description", "verified", "status", "views", "seller", "agent_listing", "created_at")
        read_only_fields = ("id", "views", "created_at")

    def get_seller(self, obj) -> str:
        return obj.owner.get_full_name() or obj.owner.username

    def create(self, validated_data):
        media_files = validated_data.pop("media_files", [])
        prop = super().create(validated_data)
        for position, uploaded_file in enumerate(media_files):
            media_type = "video" if uploaded_file.content_type.startswith("video/") else "image"
            PropertyMedia.objects.create(property=prop, file=uploaded_file, media_type=media_type, position=position)
        return prop


class SavedPropertySerializer(serializers.ModelSerializer):
    property = PropertySerializer(read_only=True)

    class Meta:
        model = SavedProperty
        fields = ("id", "property", "created_at")


class EnquirySerializer(serializers.ModelSerializer):
    property_id = serializers.PrimaryKeyRelatedField(source="property", queryset=Property.objects.filter(status=Property.Status.ACTIVE))
    property_title = serializers.CharField(source="property.title", read_only=True)
    buyer_name = serializers.SerializerMethodField()
    preview = serializers.SerializerMethodField()
    status = serializers.ChoiceField(choices=Enquiry.Status.choices, required=False)

    class Meta:
        model = Enquiry
        fields = ("id", "property_id", "property_title", "buyer_name", "message", "preview", "status", "created_at", "updated_at")
        read_only_fields = ("id", "created_at")

    def get_preview(self, obj) -> str:
        return getattr(obj, "last_text", None) or obj.message

    def validate(self, attrs):
        if self.instance and set(attrs) - {"status"}:
            raise serializers.ValidationError("Only the enquiry status can be updated.")
        return attrs

    def get_buyer_name(self, obj) -> str:
        return obj.buyer.get_full_name() or obj.buyer.username

    def create(self, validated_data):
        return Enquiry.objects.create(buyer=self.context["request"].user, **validated_data)



class EnquiryMessageSerializer(serializers.ModelSerializer):
    mine = serializers.SerializerMethodField()
    client_id = serializers.CharField(max_length=80, write_only=True)

    class Meta:
        model = EnquiryMessage
        fields = ("id", "text", "client_id", "created_at", "mine")
        read_only_fields = ("id", "created_at")

    def get_mine(self, obj) -> bool:
        return obj.sender_id == self.context["request"].user.pk
