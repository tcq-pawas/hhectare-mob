from django.urls import include, path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView

from .views import (
    CurrentUserView,
    EnquiryViewSet,
    HealthView,
    LoginView,
    PropertyViewSet,
    RegisterView,
    SavedPropertyDetailView,
    SavedPropertyListView,
)

router = DefaultRouter()
router.register("properties", PropertyViewSet, basename="property")
router.register("enquiries", EnquiryViewSet, basename="enquiry")

urlpatterns = [
    path("health/", HealthView.as_view(), name="health"),
    path("auth/register/", RegisterView.as_view(), name="register"),
    path("auth/login/", LoginView.as_view(), name="login"),
    path("auth/refresh/", TokenRefreshView.as_view(), name="token-refresh"),
    path("auth/me/", CurrentUserView.as_view(), name="current-user"),
    path("saved/", SavedPropertyListView.as_view(), name="saved-list"),
    path("saved/<uuid:property_id>/", SavedPropertyDetailView.as_view(), name="saved-detail"),
    path("", include(router.urls)),
]
