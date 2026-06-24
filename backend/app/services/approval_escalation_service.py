from datetime import datetime

from fastapi import HTTPException

from sqlalchemy.orm import Session

from app.models.approval_escalation_model import ApprovalEscalation
from app.repositories.approval_escalation_repository import (
    create_escalation,
    get_all_escalations,
    get_approval_escalations,
    get_escalation_by_id,
    get_pending_escalations
)


def escalate_approval(
    db: Session,
    approval_id: int,
    escalated_from: int,
    escalated_to: int,
    reason: str,
    escalation_level: int = 1
):
    escalation = ApprovalEscalation(
        approval_id=approval_id,
        escalated_from=escalated_from,
        escalated_to=escalated_to,
        reason=reason,
        escalation_level=escalation_level,
        status="pending"
    )

    create_escalation(
        db,
        escalation
    )

    db.commit()

    db.refresh(escalation)

    return escalation


def list_escalations(
    db: Session
):
    return get_all_escalations(db)


def list_pending_escalations(
    db: Session
):
    return get_pending_escalations(db)


def escalation_history(
    db: Session,
    approval_id: int
):
    return get_approval_escalations(
        db,
        approval_id
    )


def resolve_escalation(
    db: Session,
    escalation_id: int
):
    escalation = get_escalation_by_id(
        db,
        escalation_id
    )

    if not escalation:
        raise HTTPException(
            status_code=404,
            detail="Escalation not found"
        )

    if escalation.status == "resolved":
        raise HTTPException(
            status_code=400,
            detail="Escalation already resolved"
        )

    if escalation.status == "cancelled":
        raise HTTPException(
            status_code=400,
            detail="Escalation already cancelled"
        )

    escalation.status = "resolved"
    escalation.resolved_at = datetime.utcnow()

    db.commit()

    db.refresh(escalation)

    return escalation


def cancel_escalation(
    db: Session,
    escalation_id: int
):
    escalation = get_escalation_by_id(
        db,
        escalation_id
    )

    if not escalation:
        raise HTTPException(
            status_code=404,
            detail="Escalation not found"
        )

    if escalation.status == "resolved":
        raise HTTPException(
            status_code=400,
            detail="Escalation already resolved"
        )

    if escalation.status == "cancelled":
        raise HTTPException(
            status_code=400,
            detail="Escalation already cancelled"
        )

    escalation.status = "cancelled"

    db.commit()

    db.refresh(escalation)

    return escalation