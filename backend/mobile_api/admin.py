from django.contrib import admin

from .models import Enquiry, OTP, Profile, Property, PropertyMedia, SavedProperty

admin.site.register(Profile)
admin.site.register(OTP)
admin.site.register(Property)
admin.site.register(PropertyMedia)
admin.site.register(SavedProperty)
admin.site.register(Enquiry)
