import uuid

from django.conf import settings
from django.db import models


class Profile(models.Model):
    class Role(models.TextChoices):
        BUYER = "Buyer", "Buyer"
        SELLER = "Seller", "Seller"

    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="profile")
    role = models.CharField(max_length=10, choices=Role.choices)
    phone = models.CharField(max_length=20, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user.username} ({self.role})"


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

