from sqlalchemy import select
from sqlalchemy.orm import Session

from fastapi import HTTPException

from app.models.sla_rule_model import SLARule


def create_sla_rule(
    db: Session,
    data,
    current_user
):
    rule = SLARule(
        module_name=data.module_name,
        priority=data.priority,
        allowed_hours=data.allowed_hours,
        escalation_enabled=data.escalation_enabled,
        escalation_after_hours=data.escalation_after_hours,
        is_active=data.is_active,
        created_by=current_user.id
    )

    db.add(rule)
    db.commit()
    db.refresh(rule)

    return rule


def get_sla_rules(
    db: Session
):
    return db.execute(
        select(SLARule)
    ).scalars().all()


def get_sla_rule(
    db: Session,
    rule_id: int
):
    rule = db.get(
        SLARule,
        rule_id
    )

    if not rule:
        raise HTTPException(
            status_code=404,
            detail="SLA rule not found"
        )

    return rule


def update_sla_rule(
    db,
    rule_id,
    payload,
    current_user
):
    rule = get_sla_rule(
        db,
        rule_id
    )

    rule.module_name = payload.module_name
    rule.priority = payload.priority
    rule.allowed_hours = payload.allowed_hours
    rule.escalation_enabled = payload.escalation_enabled
    rule.escalation_after_hours = payload.escalation_after_hours
    rule.is_active = payload.is_active

    db.commit()
    db.refresh(rule)

    return rule


def delete_sla_rule(
    db: Session,
    rule_id: int
):
    rule = db.get(
        SLARule,
        rule_id
    )

    if not rule:
        raise HTTPException(
            status_code=404,
            detail="SLA Rule not found"
        )

    rule.is_active = False

    db.commit()

    return {
        "message": "SLA Rule disabled successfully"
    }