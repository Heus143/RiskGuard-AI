
import csv
import io
import logging
import textwrap

from datetime import datetime
from zoneinfo import ZoneInfo

from fastapi import (
    FastAPI,
    Depends,
    HTTPException,
    UploadFile,
    File,
    Query
)
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse, Response, JSONResponse

from sqlalchemy.orm import Session

from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas

from .database import Base, engine, get_db
from .config import CORS_ORIGINS
from .models import User, Risk, Control, AuditLog
from .schemas import (
    RegisterIn,
    LoginIn,
    UserOut,
    RiskIn,
    RiskOut,
    ControlIn,
    ControlOut
)
from .security import (
    hash_password,
    verify_password,
    create_access_token,
    get_current_user,
    require_admin
)
from .audit import log_action


Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="RiskGuard AI API",
    version="1.0.0",
    description="Enterprise Risk and Compliance Management"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# ============================================================
# COMMON HELPERS
# ============================================================

def assess(likelihood, impact):
    score = likelihood * impact

    if score <= 4:
        level = "Low"
    elif score <= 9:
        level = "Medium"
    elif score <= 16:
        level = "High"
    else:
        level = "Critical"

    return score, level


def is_admin(user):
    return user.role == "admin"


def risk_query(db, user):
    query = db.query(Risk)

    if not is_admin(user):
        query = query.filter(Risk.created_by == user.id)

    return query


def control_query(db, user):
    query = db.query(Control)

    if not is_admin(user):
        query = query.filter(Control.created_by == user.id)

    return query


def audit_query(db, user):
    query = db.query(AuditLog)

    if not is_admin(user):
        query = query.filter(AuditLog.user_id == user.id)

    return query


def validate_linked_risk(db, user, risk_id):
    if risk_id is None:
        return

    risk = risk_query(db, user).filter(
        Risk.id == risk_id
    ).first()

    if not risk:
        raise HTTPException(
            status_code=404,
            detail="Linked risk not found"
        )


def safe_csv_value(value):
    value = "" if value is None else str(value)

    if value.lstrip().startswith(("=", "+", "-", "@", "\t", "\r")):
        return "'" + value

    return value


# ============================================================
# HEALTH
# ============================================================

@app.get("/")
def root():
    return {
        "message": "RiskGuard AI API is running",
        "docs": "/docs"
    }


@app.get("/api/health")
def health():
    return {
        "status": "ok",
        "service": "RiskGuard AI"
    }


# ============================================================
# AUTHENTICATION
# ============================================================

@app.post("/api/auth/register", response_model=UserOut)
def register(
    payload: RegisterIn,
    db: Session = Depends(get_db)
):
    email = payload.email.lower().strip()

    existing = db.query(User).filter(
        User.email == email
    ).first()

    if existing:
        raise HTTPException(
            status_code=409,
            detail="Email already registered"
        )

    user = User(
        name=payload.name.strip(),
        email=email,
        country=payload.country,
        phone=payload.phone,
        password_hash=hash_password(payload.password),
        role="analyst"
    )

    db.add(user)
    db.flush()

    log_action(
        db,
        user,
        "REGISTER",
        "User",
        user.id,
        "Account created"
    )

    db.commit()
    db.refresh(user)

    return user


@app.post("/api/auth/login")
def login(
    payload: LoginIn,
    db: Session = Depends(get_db)
):
    email = payload.email.lower().strip()

    user = db.query(User).filter(
        User.email == email
    ).first()

    if not user or not verify_password(
        payload.password,
        user.password_hash
    ):
        log_action(
            db,
            user,
            "LOGIN_FAILED",
            "User",
            user.id if user else None,
            "Invalid login credentials"
        )

        db.commit()

        raise HTTPException(
            status_code=401,
            detail="Incorrect email or password"
        )

    token = create_access_token(user.id)

    log_action(
        db,
        user,
        "LOGIN",
        "User",
        user.id,
        "Successful login"
    )

    db.commit()

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": UserOut.model_validate(user).model_dump()
    }


@app.post("/api/auth/logout")
def logout(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    log_action(
        db,
        user,
        "LOGOUT",
        "User",
        user.id,
        "User logged out successfully"
    )

    db.commit()

    return {
        "message": "Logged out successfully"
    }


@app.get("/api/auth/me", response_model=UserOut)
def me(user: User = Depends(get_current_user)):
    return user


@app.get("/api/users", response_model=list[UserOut])
def users(
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    return db.query(User).order_by(
        User.created_at.desc()
    ).all()


# ============================================================
# RISK REGISTER
# ============================================================

@app.post("/api/risks", response_model=RiskOut)
def create_risk(
    payload: RiskIn,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    score, level = assess(
        payload.likelihood,
        payload.impact
    )

    risk = Risk(
        **payload.model_dump(),
        score=score,
        level=level,
        created_by=user.id
    )

    db.add(risk)
    db.flush()

    log_action(
        db,
        user,
        "CREATE",
        "Risk",
        risk.id,
        f"Created risk: {risk.title}"
    )

    db.commit()
    db.refresh(risk)

    return risk


@app.get("/api/risks", response_model=list[RiskOut])
def list_risks(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
    level: str | None = Query(default=None),
    status: str | None = Query(default=None)
):
    query = risk_query(db, user)

    if level:
        query = query.filter(Risk.level == level)

    if status:
        query = query.filter(Risk.status == status)

    return query.order_by(
        Risk.created_at.desc()
    ).all()


@app.get("/api/risks/{risk_id}", response_model=RiskOut)
def get_risk(
    risk_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    risk = risk_query(db, user).filter(
        Risk.id == risk_id
    ).first()

    if not risk:
        raise HTTPException(404, "Risk not found")

    return risk


@app.put("/api/risks/{risk_id}", response_model=RiskOut)
def update_risk(
    risk_id: int,
    payload: RiskIn,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    risk = risk_query(db, user).filter(
        Risk.id == risk_id
    ).first()

    if not risk:
        raise HTTPException(404, "Risk not found")

    for key, value in payload.model_dump().items():
        setattr(risk, key, value)

    risk.score, risk.level = assess(
        risk.likelihood,
        risk.impact
    )

    log_action(
        db,
        user,
        "UPDATE",
        "Risk",
        risk.id,
        f"Updated risk: {risk.title}"
    )

    db.commit()
    db.refresh(risk)

    return risk


@app.delete("/api/risks/{risk_id}")
def delete_risk(
    risk_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    risk = risk_query(db, user).filter(
        Risk.id == risk_id
    ).first()

    if not risk:
        raise HTTPException(404, "Risk not found")

    title = risk.title

    db.delete(risk)

    log_action(
        db,
        user,
        "DELETE",
        "Risk",
        risk_id,
        f"Deleted risk: {title}"
    )

    db.commit()

    return {
        "message": "Risk deleted"
    }


# ============================================================
# INTERNAL CONTROLS
# ============================================================

@app.post("/api/controls", response_model=ControlOut)
def create_control(
    payload: ControlIn,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    validate_linked_risk(
        db,
        user,
        payload.risk_id
    )

    control = Control(
        **payload.model_dump(),
        created_by=user.id
    )

    db.add(control)
    db.flush()

    log_action(
        db,
        user,
        "CREATE",
        "Control",
        control.id,
        f"Created control: {control.name}"
    )

    db.commit()
    db.refresh(control)

    return control


@app.get("/api/controls", response_model=list[ControlOut])
def list_controls(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    return control_query(
        db,
        user
    ).order_by(
        Control.created_at.desc()
    ).all()


@app.put("/api/controls/{control_id}", response_model=ControlOut)
def update_control(
    control_id: int,
    payload: ControlIn,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    control = control_query(db, user).filter(
        Control.id == control_id
    ).first()

    if not control:
        raise HTTPException(404, "Control not found")

    validate_linked_risk(
        db,
        user,
        payload.risk_id
    )

    for key, value in payload.model_dump().items():
        setattr(control, key, value)

    log_action(
        db,
        user,
        "UPDATE",
        "Control",
        control.id,
        f"Updated control: {control.name}"
    )

    db.commit()
    db.refresh(control)

    return control


@app.delete("/api/controls/{control_id}")
def delete_control(
    control_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    control = control_query(db, user).filter(
        Control.id == control_id
    ).first()

    if not control:
        raise HTTPException(404, "Control not found")

    db.delete(control)

    log_action(
        db,
        user,
        "DELETE",
        "Control",
        control_id,
        "Deleted control"
    )

    db.commit()

    return {
        "message": "Control deleted"
    }


# ============================================================
# AUDIT LOGS
# ============================================================

@app.get("/api/audit-logs")
def audit_logs(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
    limit: int = Query(default=200, ge=1, le=500)
):
    return audit_query(
        db,
        user
    ).order_by(
        AuditLog.created_at.desc()
    ).limit(limit).all()


# ============================================================
# DASHBOARD ANALYTICS
# ============================================================

@app.get("/api/analytics")
def analytics(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    risks = risk_query(db, user).all()
    controls_count = control_query(db, user).count()

    levels = ["Low", "Medium", "High", "Critical"]

    return {
        "total_risks": len(risks),
        "open_risks": sum(
            1 for risk in risks
            if (risk.status or "").lower() == "open"
        ),
        "critical_risks": sum(
            1 for risk in risks
            if risk.level == "Critical"
        ),
        "high_risks": sum(
            1 for risk in risks
            if risk.level == "High"
        ),
        "total_controls": controls_count,
        "risk_by_level": {
            level: sum(
                1 for risk in risks
                if risk.level == level
            )
            for level in levels
        },
        "risk_by_category": {
            category: sum(
                1 for risk in risks
                if risk.category == category
            )
            for category in sorted({
                risk.category for risk in risks
                if risk.category
            })
        }
    }


# ============================================================
# DATA QUALITY ANALYZER
# ============================================================

@app.post("/api/data-quality/analyze")
async def analyze_data(
    file: UploadFile = File(...),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not file.filename or not file.filename.lower().endswith(".csv"):
        raise HTTPException(
            400,
            "Please upload a CSV file"
        )

    raw = await file.read()

    if len(raw) > 5 * 1024 * 1024:
        raise HTTPException(
            413,
            "File must be 5 MB or smaller"
        )

    try:
        import pandas as pd

        frame = pd.read_csv(io.BytesIO(raw))

    except Exception:
        raise HTTPException(
            400,
            "Could not read CSV. Please check the file format."
        )

    total_cells = int(
        frame.shape[0] * frame.shape[1]
    )

    missing = int(
        frame.isna().sum().sum()
    )

    duplicate_rows = int(
        frame.duplicated().sum()
    )

    blank_values = {}

    for column in frame.columns:
        blank_values[str(column)] = int(
            frame[column]
            .astype(str)
            .str.strip()
            .eq("")
            .sum()
        )

    quality = (
        100.0
        if total_cells == 0
        else round(
            max(
                0,
                100 * (
                    1 - (
                        missing
                        + duplicate_rows * max(1, frame.shape[1])
                    ) / max(1, total_cells)
                )
            ),
            2
        )
    )

    result = {
        "filename": file.filename,
        "rows": int(frame.shape[0]),
        "columns": int(frame.shape[1]),
        "missing_values": missing,
        "duplicate_rows": duplicate_rows,
        "blank_values_by_column": blank_values,
        "quality_score": quality
    }

    log_action(
        db,
        user,
        "ANALYZE",
        "DataQuality",
        None,
        f"Analyzed {file.filename}"
    )

    db.commit()

    return result


# ============================================================
# CSV REPORT
# ============================================================

@app.get("/api/reports/risks.csv")
def risks_csv(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    output = io.StringIO()
    writer = csv.writer(output)

    writer.writerow([
        "ID",
        "Title",
        "Category",
        "Likelihood",
        "Impact",
        "Score",
        "Level",
        "Owner",
        "Status",
        "Mitigation Plan"
    ])

    risks = risk_query(
        db,
        user
    ).order_by(Risk.id).all()

    for risk in risks:
        writer.writerow([
            risk.id,
            safe_csv_value(risk.title),
            safe_csv_value(risk.category),
            risk.likelihood,
            risk.impact,
            risk.score,
            safe_csv_value(risk.level),
            safe_csv_value(risk.owner),
            safe_csv_value(risk.status),
            safe_csv_value(risk.mitigation_plan)
        ])

    output.seek(0)

    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={
            "Content-Disposition":
            "attachment; filename=risk-register.csv"
        }
    )


# ============================================================
# PDF REPORT
# ============================================================

@app.get("/api/reports/risks.pdf")
def risks_pdf(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    buffer = io.BytesIO()

    pdf = canvas.Canvas(
        buffer,
        pagesize=A4
    )

    width, height = A4

    def add_header():
        pdf.setFont("Helvetica-Bold", 16)

        pdf.drawString(
            40,
            height - 50,
            "RiskGuard AI - Risk Assessment Report"
        )

        pdf.setFont("Helvetica", 9)

        pdf.drawString(
            40,
            height - 70,
            f"Generated: {datetime.now(ZoneInfo('Asia/Kolkata')).strftime('%Y-%m-%d %I:%M:%S %p IST')}"
        )

        pdf.setStrokeColorRGB(
            0.75,
            0.75,
            0.75
        )

        pdf.line(
            40,
            height - 85,
            width - 40,
            height - 85
        )

    add_header()

    y = height - 110

    risks = risk_query(
        db,
        user
    ).order_by(
        Risk.score.desc()
    ).all()

    if not risks:
        pdf.setFont("Helvetica", 11)

        pdf.drawString(
            40,
            y,
            "No risk records available."
        )

    else:
        for risk in risks:

            if y < 100:
                pdf.showPage()
                add_header()
                y = height - 110

            pdf.setFont(
                "Helvetica-Bold",
                12
            )

            pdf.drawString(
                40,
                y,
                f"Risk #{risk.id}"
            )

            y -= 22

            risk_details = [
                f"Title: {risk.title}",
                f"Category: {risk.category}",
                f"Likelihood: {risk.likelihood}",
                f"Impact: {risk.impact}",
                f"Risk Score: {risk.score}",
                f"Severity: {risk.level}",
                f"Owner: {risk.owner}",
                f"Status: {risk.status}",
                f"Mitigation Plan: {risk.mitigation_plan}"
            ]

            pdf.setFont(
                "Helvetica",
                10
            )

            for detail in risk_details:

                wrapped_lines = textwrap.wrap(
                    str(detail),
                    width=95
                ) or [""]

                for line in wrapped_lines:

                    if y < 60:
                        pdf.showPage()
                        add_header()
                        y = height - 110

                        pdf.setFont(
                            "Helvetica",
                            10
                        )

                    pdf.drawString(
                        50,
                        y,
                        line
                    )

                    y -= 15

            y -= 15

    pdf.save()
    buffer.seek(0)

    return Response(
        content=buffer.getvalue(),
        media_type="application/pdf",
        headers={
            "Content-Disposition":
            "attachment; filename=risk-assessment-report.pdf"
        }
    )


# ============================================================
# GLOBAL ERROR HANDLER
# ============================================================

@app.exception_handler(Exception)
async def unhandled_exception_handler(request, exc):
    logging.exception(
        "Unhandled RiskGuard API error",
        exc_info=exc
    )

    return JSONResponse(
        status_code=500,
        content={
            "detail": "Internal server error"
        }
    )
