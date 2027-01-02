import uuid

from django.conf import settings
from django.db import models


class Profile(models.Model):
    class Role(models.TextChoices):
        BUYER = "Buyer", "Buyer"
        SELLER = "Seller", "Seller"
        AGENT = "Agent", "Agent"
        INVESTOR = "Investor", "Investor"

    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="profile")
    role = models.CharField(max_length=16, choices=Role.choices)
    # Small, private JPEG thumbnail returned only with the current user's account.
    profile_photo = models.TextField(blank=True, default="")
    phone = models.CharField(max_length=20, blank=True)
    is_verified = models.BooleanField(default=False)
    # Blank for legacy profiles which predate channel verification.
    primary_channel = models.CharField(max_length=5, blank=True)
    agency_name = models.CharField(max_length=140, blank=True)
    rera_number = models.CharField(max_length=64, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["phone"], condition=~models.Q(phone=""), name="unique_profile_phone"),
        ]

    def __str__(self):
        return f"{self.user.username} ({self.role})"


class OTP(models.Model):
    class Channel(models.TextChoices):
        EMAIL = "email", "Email"
        SMS = "sms", "SMS"

    class Purpose(models.TextChoices):
        REGISTER = "register", "Register"
        RESET = "reset", "Password Reset"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, null=True)
    is_resend = models.BooleanField(default=False)
    identifier = models.CharField(max_length=255, db_index=True)
    channel = models.CharField(max_length=10, choices=Channel.choices)
    code_hash = models.CharField(max_length=128)
    purpose = models.CharField(max_length=16, choices=Purpose.choices)
    expires_at = models.DateTimeField()
    attempts = models.PositiveSmallIntegerField(default=0)
    locked_until = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    consumed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["identifier", "purpose"], condition=models.Q(consumed_at=None),
                                    name="unique_active_otp"),
        ]
        ordering = ("-created_at",)
        indexes = [
            models.Index(fields=("identifier", "purpose", "-created_at")),
        ]

    def __str__(self):
        return f"OTP({self.identifier}, {self.purpose})"


class Property(models.Model):
    class Category(models.TextChoices):
        AGRICULTURAL = "Agricultural", "Agricultural"
        RESIDENTIAL = "Residential", "Residential"
        COMMERCIAL = "Commercial", "Commercial"
        FARMHOUSE = "Farmhouse", "Farmhouse"

    class Status(models.TextChoices):
        ACTIVE = "Active", "Active"
        PENDING = "Pending", "Pending"
        DRAFT = "Draft", "Draft"
        PAUSED = "Paused", "Paused"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="land_listings")
    title = models.CharField(max_length=140)
    category = models.CharField(max_length=20, choices=Category.choices)
    location = models.CharField(max_length=180)
    district = models.CharField(max_length=100, blank=True)
    area = models.DecimalField(max_digits=12, decimal_places=2)
    area_unit = models.CharField(max_length=16, default="Acres")
    price = models.DecimalField(max_digits=14, decimal_places=2)
    image = models.URLField(blank=True)
    description = models.TextField(blank=True)
    verified = models.BooleanField(default=False)
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.PENDING)
    views = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ("-created_at",)

    def __str__(self):
        return self.title


class PropertyMedia(models.Model):
    class MediaType(models.TextChoices):
        IMAGE = "image", "Image"
        VIDEO = "video", "Video"

    property = models.ForeignKey(Property, on_delete=models.CASCADE, related_name="media")
    file = models.FileField(upload_to="properties/%Y/%m/")
    media_type = models.CharField(max_length=5, choices=MediaType.choices)
    position = models.PositiveSmallIntegerField(default=0)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ("position", "id")

    def __str__(self):
        return f"{self.media_type} for {self.property.title}"


class SavedProperty(models.Model):
    buyer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="saved_land")
    property = models.ForeignKey(Property, on_delete=models.CASCADE, related_name="saved_by")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [models.UniqueConstraint(fields=("buyer", "property"), name="unique_saved_land_per_buyer")]
        ordering = ("-created_at",)


class Enquiry(models.Model):
    class Status(models.TextChoices):
        PENDING = "Pending", "Pending"
        RESPONDED = "Responded", "Responded"
        SCHEDULED = "Scheduled", "Scheduled"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    property = models.ForeignKey(Property, on_delete=models.CASCADE, related_name="enquiries")
    buyer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="land_enquiries")
    message = models.TextField(max_length=1200)
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.PENDING)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ("-created_at",)



class EnquiryMessage(models.Model):
    enquiry = models.ForeignKey(Enquiry, related_name="replies", on_delete=models.CASCADE)
    sender = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    text = models.CharField(max_length=1200)
    client_id = models.CharField(max_length=80)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ("id",)
        constraints = [
            models.UniqueConstraint(fields=("enquiry", "sender", "client_id"), name="unique_enquiry_send")
        ]
        indexes = [models.Index(fields=("enquiry", "id"))]


class ExternalBookmark(models.Model):
    buyer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    property_id = models.CharField(max_length=180)

    class Meta:
        constraints = [models.UniqueConstraint(fields=("buyer", "property_id"), name="unique_external_bookmark")]


class ExternalEnquiry(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    buyer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    property_id = models.CharField(max_length=180)
    property_title = models.TextField()
    message = models.TextField(max_length=1200)
    response = models.TextField(blank=True, max_length=1200)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ("-updated_at",)
        constraints = [models.UniqueConstraint(fields=("buyer", "property_id"), name="unique_external_enquiry")]


class SupportMessage(models.Model):
    sender = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    message = models.TextField(max_length=2000)
    created_at = models.DateTimeField(auto_now_add=True)
    resolved = models.BooleanField(default=False)

    class Meta:
        ordering = ["-created_at"]
