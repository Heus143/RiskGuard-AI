
from typing import Optional

from pydantic import BaseModel, EmailStr, Field, ConfigDict


# ==============================
# AUTHENTICATION SCHEMAS
# ==============================

class RegisterIn(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=8)
    country: str = Field(min_length=2, max_length=100)
    phone: str = Field(min_length=7, max_length=20)


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    id: int
    name: str
    email: EmailStr
    role: str
    country: Optional[str] = None
    phone: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)


# ==============================
# RISK MANAGEMENT SCHEMAS
# ==============================

class RiskIn(BaseModel):
    title: str = Field(min_length=3, max_length=180)
    description: str = ""
    category: str = "Operational"
    likelihood: int = Field(ge=1, le=5)
    impact: int = Field(ge=1, le=5)
    owner: str = ""
    status: str = "Open"
    mitigation_plan: str = ""


class RiskOut(RiskIn):
    id: int
    score: int
    level: str

    model_config = ConfigDict(from_attributes=True)


# ==============================
# INTERNAL CONTROL SCHEMAS
# ==============================

class ControlIn(BaseModel):
    name: str = Field(min_length=3, max_length=180)
    description: str = ""
    control_type: str = "Preventive"
    owner: str = ""
    status: str = "Planned"
    effectiveness: str = "Not Assessed"
    risk_id: Optional[int] = Field(default=None, ge=1)


class ControlOut(ControlIn):
    id: int

    model_config = ConfigDict(from_attributes=True)
