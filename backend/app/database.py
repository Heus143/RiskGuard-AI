
import os

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base


# ==============================
# DATABASE CONFIGURATION
# ==============================

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "sqlite:///./riskguard.db",
)

connect_args = (
    {"check_same_thread": False}
    if DATABASE_URL.startswith("sqlite")
    else {}
)


# ==============================
# DATABASE ENGINE
# ==============================

engine = create_engine(
    DATABASE_URL,
    connect_args=connect_args,
    pool_pre_ping=True,
)


# ==============================
# DATABASE SESSION
# ==============================

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
)


# ==============================
# BASE MODEL
# ==============================

Base = declarative_base()


# ==============================
# DATABASE DEPENDENCY
# ==============================

def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()
