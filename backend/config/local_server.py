"""Settings for the development launcher, including isolated Wi-Fi demos."""
import secrets

from .settings import *  # noqa: F403

if DEBUG and OTP_MODE == "demo":
    demo_dir = BASE_DIR / ".phone-demo"
    demo_dir.mkdir(exist_ok=True)
    key = demo_dir / "secret"
    if not key.exists():
        with key.open("x", encoding="ascii") as stream:
            stream.write(secrets.token_urlsafe(50))
    SECRET_KEY = key.read_text(encoding="ascii")
    DATABASES = {"default": {**DATABASES["default"], "NAME": demo_dir / "db.sqlite3"}}
    MEDIA_ROOT = demo_dir / "media"
    PHONE_OTP_DEMO = True
    print("Phone demo: separate test accounts. Use any 6 digits on trusted private Wi-Fi.")
