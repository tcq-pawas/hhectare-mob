# Paste into config/urls.py (or your existing project's urls.py)

from django.urls import path, include
from drf_spectacular.views import SpectacularAPIView

urlpatterns += [
    path("api/mobile/v1/", include("mobile_api.urls")),
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
]

# ---- Then create mobile_api/urls.py with: ----
# urlpatterns = []
