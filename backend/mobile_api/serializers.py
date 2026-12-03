from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
import re
from rest_framework import serializers

from .models import Enquiry, Profile, Property, SavedProperty

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    name = serializers.SerializerMethodField()
    role = serializers.CharField(source="profile.role", read_only=True)
    phone = serializers.CharField(source="profile.phone", read_only=True)

    class Meta:
        model = User
        fields = ("id", "email", "name", "role", "phone")

    def get_name(self, user):
        return user.get_full_name() or user.username


class RegisterSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=150, required=False, allow_blank=True)
    email = serializers.EmailField(required=False, allow_blank=True)
    password = serializers.CharField(write_only=True, min_length=8)
    role = serializers.ChoiceField(choices=Profile.Role.choices, default=Profile.Role.BUYER)
    phone = serializers.CharField(max_length=20, required=False, allow_blank=True)

    def validate(self, attrs):
        email = attrs.get("email", "").strip().lower()
        phone = re.sub(r"\D", "", attrs.get("phone", ""))
        if not email and not phone:
            raise serializers.ValidationError({"identifier": "Enter an email or mobile number."})
        if phone and Profile.objects.filter(phone=phone).exists():
            raise serializers.ValidationError({"phone": "An account with this mobile number already exists."})
        if not email:
            email = f"{phone}@phone.hhectare.local"
        if User.objects.filter(email__iexact=email).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        attrs["email"] = email
        attrs["phone"] = phone
        return attrs

    def validate_password(self, value):
        validate_password(value)
        return value

    def create(self, validated_data):
        name = validated_data.pop("name", "").strip()
        password = validated_data.pop("password")
        role = validated_data.pop("role", Profile.Role.BUYER)
        phone = validated_data.pop("phone", "")
        email = validated_data["email"]
        if not name:
            name = "Hhectare Buyer" if phone else email.split("@", 1)[0].replace(".", " ").title()
        first_name, _, last_name = name.partition(" ")
        user = User.objects.create_user(username=email, email=email, password=password, first_name=first_name, last_name=last_name)
        Profile.objects.create(user=user, role=role, phone=phone)
        return user


class PropertySerializer(serializers.ModelSerializer):
    seller = serializers.SerializerMethodField()
    area = serializers.DecimalField(max_digits=12, decimal_places=2)
    status = serializers.ChoiceField(choices=Property.Status.choices, required=False, default=Property.Status.ACTIVE)
    verified = serializers.BooleanField(read_only=True)

    class Meta:
        model = Property
        fields = ("id", "title", "category", "location", "district", "area", "area_unit", "price", "image", "description", "verified", "status", "views", "seller", "created_at")
        read_only_fields = ("id", "views", "created_at")

    def get_seller(self, obj):
        return obj.owner.get_full_name() or obj.owner.username


class SavedPropertySerializer(serializers.ModelSerializer):
    property = PropertySerializer(read_only=True)

    class Meta:
        model = SavedProperty
        fields = ("id", "property", "created_at")


class EnquirySerializer(serializers.ModelSerializer):
    property_id = serializers.PrimaryKeyRelatedField(source="property", queryset=Property.objects.filter(status=Property.Status.ACTIVE), write_only=True)
    property_title = serializers.CharField(source="property.title", read_only=True)
    buyer_name = serializers.SerializerMethodField()
    preview = serializers.CharField(source="message", read_only=True)
    status = serializers.ChoiceField(choices=Enquiry.Status.choices, required=False)

    class Meta:
        model = Enquiry
        fields = ("id", "property_id", "property_title", "buyer_name", "message", "preview", "status", "created_at")
        read_only_fields = ("id", "created_at")

    def get_buyer_name(self, obj):
        return obj.buyer.get_full_name() or obj.buyer.username

    def create(self, validated_data):
        return Enquiry.objects.create(buyer=self.context["request"].user, **validated_data)

