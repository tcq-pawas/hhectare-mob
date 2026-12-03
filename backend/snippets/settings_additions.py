# Paste into config/settings.py (or your existing project's settings.py)

INSTALLED_APPS += [
    "rest_framework",
    "corsheaders",
    "drf_spectacular",
    "mobile_api",
]

MIDDLEWARE.insert(0, "corsheaders.middleware.CorsMiddleware")

REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": [
        "rest_framework_simplejwt.authentication.JWTAuthentication",
    ],
    "DEFAULT_SCHEMA_CLASS": "drf_spectacular.openapi.AutoSchema",
    "DEFAULT_PAGINATION_CLASS": "rest_framework.pagination.PageNumberPagination",
    "PAGE_SIZE": 20,
}

# DEV ONLY - tighten before production
CORS_ALLOW_ALL_ORIGINS = True
ALLOWED_HOSTS = ["*"]
