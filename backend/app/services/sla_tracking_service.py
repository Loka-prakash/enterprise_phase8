from datetime import datetime, timedelta

from fastapi import HTTPException

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.sla_rule_model import SLARule
from app.models.sla_tracking_model import SLATracking


def start_sla_tracking(
    db: Session,
    module_name: str,
    record_id: int,
    priority: str
):
    rule = db.execute(
        select(SLARule).where(
            SLARule.module_name == module_name,
            SLARule.priority == priority,
            SLARule.is_active == True
        )
    ).scalar_one_or_none()

    if not rule:
        raise HTTPException(
            status_code=404,
            detail="No active SLA rule found"
        )

    start_time = datetime.utcnow()

    due_time = start_time + timedelta(
        hours=rule.allowed_hours
    )

    tracking = SLATracking(
        module_name=module_name,
        record_id=record_id,
        sla_rule_id=rule.id,
        start_time=start_time,
        due_time=due_time,
        status="active"
    )

    db.add(tracking)

    db.commit()

    db.refresh(tracking)

    return tracking


def complete_sla_tracking(
    db: Session,
    tracking_id: int,
    breach_reason: str | None = None
):
    tracking = db.get(
        SLATracking,
        tracking_id
    )

    if not tracking:
        raise HTTPException(
            status_code=404,
            detail="SLA record not found"
        )

    tracking.completed_time = datetime.utcnow()

    if tracking.completed_time <= tracking.due_time:
        tracking.status = "completed"
    else:
        tracking.status = "breached"
        tracking.breach_reason = breach_reason

    db.commit()
    db.refresh(tracking)

    return tracking


def get_active_sla_records(
    db: Session
):
    return db.execute(
        select(SLATracking).where(
            SLATracking.status == "active"
        )
    ).scalars().all()


def get_breached_sla_records(
    db: Session
):
    return db.execute(
        select(SLATracking).where(
            SLATracking.status == "breached"
        )
    ).scalars().all()


def get_sla_record(
    db: Session,
    module_name: str,
    record_id: int
):
    return db.execute(
        select(SLATracking).where(
            SLATracking.module_name == module_name,
            SLATracking.record_id == record_id
        )
    ).scalars().all()
    
def get_sla_records_by_module(
    db: Session,
    module_name: str
):
    return db.query(
        SLATracking
    ).filter(
        SLATracking.module_name == module_name
    ).all()
    
def get_completed_sla_records(
    db: Session
):
    return db.query(
        SLATracking
    ).filter(
        SLATracking.status == "completed"
    ).all()
    
def get_overdue_sla_records(
    db: Session
):
    now = datetime.utcnow()
    return db.query(
        SLATracking
    ).filter(
        SLATracking.status == "active",
        SLATracking.due_time < now
    ).all()
    
def get_sla_records_by_status(
    db: Session,
    status: str
):
    return db.query(
        SLATracking
    ).filter(
        SLATracking.status == status
    ).all()
    
def get_sla_records_by_date_range(
    db: Session,
    from_date: datetime,
    to_date: datetime
):
    return db.query(
        SLATracking
    ).filter(
        SLATracking.start_time >= from_date,
        SLATracking.start_time <= to_date
    ).all()
    
def get_sla_summary(
    db: Session
):
    active = db.query(
        SLATracking
    ).filter(
        SLATracking.status == "active"
    ).count()

    breached = db.query(
        SLATracking
    ).filter(
        SLATracking.status == "breached"
    ).count()

    completed = db.query(
        SLATracking
    ).filter(
        SLATracking.status == "completed"
    ).count()

    escalated = db.query(
        SLATracking
    ).filter(
        SLATracking.status == "escalated"
    ).count()

    return {
        "active": active,
        "breached": breached,
        "completed": completed,
        "escalated": escalated
    }