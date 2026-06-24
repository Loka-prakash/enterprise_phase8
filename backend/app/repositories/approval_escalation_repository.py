from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.approval_escalation_model import ApprovalEscalation
from app.models.user_model import User


def _attach_names(db, escalations):
    if not escalations:
        return escalations
    user_ids = set()
    for e in escalations:
        user_ids.add(e.escalated_from)
        user_ids.add(e.escalated_to)
    users = {u.id: u.name for u in db.query(User).filter(User.id.in_(user_ids)).all()}
    for e in escalations:
        e.escalated_from_name = users.get(e.escalated_from, str(e.escalated_from))
        e.escalated_to_name = users.get(e.escalated_to, str(e.escalated_to))
    return escalations


def create_escalation(
    db: Session,
    escalation: ApprovalEscalation
):
    db.add(escalation)
    db.flush()
    return escalation


def get_escalation_by_id(
    db: Session,
    escalation_id: int
):
    return db.get(
        ApprovalEscalation,
        escalation_id
    )


def get_all_escalations(
    db: Session
):
    result = db.execute(
        select(ApprovalEscalation)
    ).scalars().all()
    return _attach_names(db, result)


def get_pending_escalations(
    db: Session
):
    result = db.execute(
        select(ApprovalEscalation)
        .where(
            ApprovalEscalation.status == "pending"
        )
    ).scalars().all()
    return _attach_names(db, result)


def get_approval_escalations(
    db: Session,
    approval_id: int
):
    result = db.execute(
        select(ApprovalEscalation)
        .where(
            ApprovalEscalation.approval_id == approval_id
        )
    ).scalars().all()
    return _attach_names(db, result)