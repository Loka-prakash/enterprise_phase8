from fastapi import (
    APIRouter,
    Depends
)

from sqlalchemy.orm import Session

from app.db.deps import get_db

from app.core.dependencies import require_admin, get_current_user

from app.schemas.sla_tracking_schema import (
    SLACompleteRequest,
    SLATrackingResponse
)
from datetime import datetime
from app.models.task_model import Task
from app.models.approval_model import Approval

from app.services.sla_tracking_service import (
    start_sla_tracking,
    complete_sla_tracking,
    get_active_sla_records,
    get_breached_sla_records,
    get_sla_record,
    get_sla_records_by_module,
    get_completed_sla_records,
    get_overdue_sla_records,
    get_sla_records_by_status,
    get_sla_records_by_date_range,
    get_sla_summary
)

router = APIRouter(
    prefix="/sla-tracking",
    tags=["SLA Tracking"]
)


@router.post(
    "/tasks/{task_id}",
    response_model=SLATrackingResponse
)
def start_task_sla(
    task_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_admin)
):

    task = db.get(Task, task_id)
    return start_sla_tracking(
    db,
    "task",
    task_id,
    task.priority
)


@router.post(
    "/approvals/{approval_id}",
    response_model=SLATrackingResponse
)
def start_approval_sla(
    approval_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_admin)
):

    approval = db.get(
    Approval,
    approval_id
)

    return start_sla_tracking(
    db,
    "approval",
    approval_id,
    approval.priority
)


@router.put(
    "/{tracking_id}/complete",
    response_model=SLATrackingResponse
)
def complete_tracking(
    tracking_id: int,
    payload: SLACompleteRequest,
    db: Session = Depends(get_db),
    current_user=Depends(require_admin)
):

    return complete_sla_tracking(
        db,
        tracking_id,
        payload.breach_reason
    )


@router.get(
    "/active",
    response_model=list[SLATrackingResponse]
)
def active_records(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    return get_active_sla_records(db)


@router.get(
    "/breached",
    response_model=list[SLATrackingResponse]
)
def breached_records(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    return get_breached_sla_records(db)

@router.get(
    "/completed",
    response_model=list[SLATrackingResponse]
)
def completed_records(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    return get_completed_sla_records(db)

@router.get(
    "/overdue",
    response_model=list[SLATrackingResponse]
)
def overdue_records(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    return get_overdue_sla_records(db)

@router.get(
    "/status/{status}",
    response_model=list[SLATrackingResponse]
)
def status_records(
    status: str,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    return get_sla_records_by_status(
        db,
        status
    )
    
@router.get(
    "/date-range"
)
def date_range_records(
    from_date: datetime,
    to_date: datetime,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    return get_sla_records_by_date_range(
        db,
        from_date,
        to_date
    )
    
@router.get(
    "/summary"
)
def sla_summary(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    return get_sla_summary(db)


@router.get(
    "/record/{module_name}/{record_id}",
    response_model=list[SLATrackingResponse]
)
def record_sla(
    module_name: str,
    record_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    return get_sla_record(
        db,
        module_name,
        record_id
    )
    
@router.get(
    "/module/{module_name}",
    response_model=list[SLATrackingResponse]
)
def module_records(
    module_name: str,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    return get_sla_records_by_module(
        db,
        module_name
    )