from .external_interest import ExternalBookmarks, ExternalRequests
from django.urls import include, path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView

from .views import (
    CheckIdentifierView,
    CurrentUserView,
    ContactView,
    EnquiryViewSet,
    ForgotPasswordView,
    HealthView,
    LoginView,
    PropertyViewSet,
    RegisterView,
    ResendOTPView,
    ResetPasswordView,
    SavedPropertyDetailView,
    SavedPropertyListView,
    VerifyOTPView,
    XRealtorsPropertyListView,
)

router = DefaultRouter()
router.register("properties", PropertyViewSet, basename="property")
router.register("enquiries", EnquiryViewSet, basename="enquiry")

urlpatterns = [
    path("contact/", ContactView.as_view(), name="contact"),
    path("external/saved/", ExternalBookmarks.as_view()),
    path("external/enquiries/", ExternalRequests.as_view()),
    path("health/", HealthView.as_view(), name="health"),
    path("external/properties/", XRealtorsPropertyListView.as_view(), name="external-properties"),
    path("auth/check-identifier/", CheckIdentifierView.as_view(), name="check-identifier"),
    path("auth/register/", RegisterView.as_view(), name="register"),
    path("auth/login/", LoginView.as_view(), name="login"),
    path("auth/verify-otp/", VerifyOTPView.as_view(), name="verify-otp"),
    path("auth/resend-otp/", ResendOTPView.as_view(), name="resend-otp"),
    path("auth/forgot-password/", ForgotPasswordView.as_view(), name="forgot-password"),
    path("auth/reset-password/", ResetPasswordView.as_view(), name="reset-password"),
    path("auth/refresh/", TokenRefreshView.as_view(), name="token-refresh"),
    path("auth/me/", CurrentUserView.as_view(), name="current-user"),
    path("saved/", SavedPropertyListView.as_view(), name="saved-list"),
    path("saved/<uuid:property_id>/", SavedPropertyDetailView.as_view(), name="saved-detail"),
    path("", include(router.urls)),
]
