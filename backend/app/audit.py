
from typing import Optional

from sqlalchemy.orm import Session

from .models import AuditLog, User


def log_action(
    db: Session,
    user: Optional[User],
    action: str,
    entity_type: str = "",
    entity_id: Optional[int] = None,
    details: str = "",
) -> None:

    entry = AuditLog(
        user_id=getattr(user, "id", None),
        user_email=getattr(user, "email", "system"),
        action=action,
        entity_type=entity_type,
        entity_id=entity_id,
        details=details,
    )

    db.add(entry)
