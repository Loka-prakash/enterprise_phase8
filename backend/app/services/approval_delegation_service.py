from datetime import datetime

from fastapi import HTTPException

from sqlalchemy.orm import Session
from sqlalchemy import select, and_

from app.models.approval_delegation_model import ApprovalDelegation
from app.models.user_model import User
from app.schemas.approval_delegation_schema import ApprovalDelegationResponse


def _attach_names(db: Session, delegations):
    user_ids = set()
    for d in delegations:
        user_ids.add(d.delegator_id)
        user_ids.add(d.delegatee_id)

    users = db.execute(select(User).where(User.id.in_(user_ids))).scalars().all()
    user_map = {u.id: u.name or u.email for u in users}

    results = []
    for d in delegations:
        resp = ApprovalDelegationResponse.model_validate(d)
        resp.delegator_name = user_map.get(d.delegator_id)
        resp.delegatee_name = user_map.get(d.delegatee_id)
        results.append(resp)
    return results


def create_delegation(db, data, delegator_id: int):
    start = datetime.fromisoformat(data.start_date) if isinstance(data.start_date, str) else data.start_date
    end = datetime.fromisoformat(data.end_date) if isinstance(data.end_date, str) else data.end_date
    if start >= end:
        raise HTTPException(
            status_code=400,
            detail="Delegation end date must be after start date"
        )

    existing = db.execute(
        select(ApprovalDelegation).where(
            and_(
                ApprovalDelegation.delegator_id == delegator_id,
                ApprovalDelegation.is_active == True,
                ApprovalDelegation.start_date < data.end_date,
                ApprovalDelegation.end_date > data.start_date,
            )
        )
    ).scalars().first()

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Delegation date conflict: you already have an active delegation in this date range"
        )

    delegation = ApprovalDelegation(
        delegator_id=delegator_id,
        delegatee_id=data.delegatee_id,
        start_date=data.start_date,
        end_date=data.end_date,
        reason=data.reason,
        is_active=True
    )

    db.add(delegation)
    db.commit()
    db.refresh(delegation)

    return _attach_names(db, [delegation])[0]


def get_my_delegations(
    db: Session,
    user_id: int
):

    delegations = db.execute(
        select(ApprovalDelegation)
        .where(
            ApprovalDelegation.delegator_id == user_id
        )
    ).scalars().all()

    return _attach_names(db, delegations)


def get_active_delegations(
    db: Session
):

    delegations = db.execute(
        select(ApprovalDelegation)
        .where(
            ApprovalDelegation.is_active == True
        )
    ).scalars().all()

    return _attach_names(db, delegations)


def cancel_delegation(
    db: Session,
    delegation_id: int
):

    delegation = db.get(
        ApprovalDelegation,
        delegation_id
    )

    if delegation:

        delegation.is_active = False

        db.commit()

        db.refresh(delegation)

    return _attach_names(db, [delegation])[0] if delegation else None