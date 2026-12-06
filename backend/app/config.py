
import os

from dotenv import load_dotenv


# ==============================
# ENVIRONMENT CONFIGURATION
# ==============================

load_dotenv()

ENVIRONMENT = os.getenv(
    "ENVIRONMENT",
    "development",
).strip().lower()


# ==============================
# JWT SECRET CONFIGURATION
# ==============================

_DEFAULT_DEV_SECRET = "CHANGE_THIS_SECRET_KEY_BEFORE_DEPLOYMENT"

SECRET_KEY = os.getenv("SECRET_KEY", "").strip()

if not SECRET_KEY:
    if ENVIRONMENT == "production":
        raise RuntimeError(
            "SECRET_KEY must be set when ENVIRONMENT=production"
        )

    SECRET_KEY = _DEFAULT_DEV_SECRET

if (
    ENVIRONMENT == "production"
    and SECRET_KEY == _DEFAULT_DEV_SECRET
):
    raise RuntimeError(
        "Replace the development SECRET_KEY before production deployment"
    )


# ==============================
# JWT SETTINGS
# ==============================

ALGORITHM = "HS256"

ACCESS_TOKEN_EXPIRE_MINUTES = int(
    os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "720")
)

if ACCESS_TOKEN_EXPIRE_MINUTES <= 0:
    raise ValueError(
        "ACCESS_TOKEN_EXPIRE_MINUTES must be greater than zero"
    )


# ==============================
# CORS CONFIGURATION
# ==============================

CORS_ORIGINS = [
    origin.strip()
    for origin in os.getenv(
        "CORS_ORIGINS",
        "http://localhost:5173",
    ).split(",")
    if origin.strip()
]
