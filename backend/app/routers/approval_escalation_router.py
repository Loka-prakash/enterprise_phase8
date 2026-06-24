from fastapi import APIRouter, Depends

from sqlalchemy.orm import Session

from app.db.deps import get_db
from app.core.dependencies import get_current_user

from app.schemas.approval_escalation_schema import (
    ApprovalEscalationCreate,
    ApprovalEscalationResponse
)

from app.services.approval_escalation_service import (
    escalate_approval,
    list_escalations,
    list_pending_escalations,
    escalation_history,
    resolve_escalation,
    cancel_escalation
)

router = APIRouter(
    prefix="/approval-escalations",
    tags=["Approval Escalations"]
)


@router.post(
    "",
    response_model=ApprovalEscalationResponse
)
def create_escalation_api(
    payload: ApprovalEscalationCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    return escalate_approval(
        db,
        payload.approval_id,
        current_user.id,
        payload.escalated_to,
        payload.reason,
        payload.escalation_level
    )


@router.get("", response_model=list[ApprovalEscalationResponse])
def get_escalations_api(
    db: Session = Depends(get_db)
):
    return list_escalations(db)


@router.get("/pending", response_model=list[ApprovalEscalationResponse])
def get_pending_api(
    db: Session = Depends(get_db)
):
    return list_pending_escalations(db)


@router.get("/approval/{approval_id}", response_model=list[ApprovalEscalationResponse])
def get_history_api(
    approval_id: int,
    db: Session = Depends(get_db)
):
    return escalation_history(
        db,
        approval_id
    )


@router.put("/{id}/resolve")
def resolve_api(
    id: int,
    db: Session = Depends(get_db)
):
    return resolve_escalation(
        db,
        id
    )


@router.put("/{id}/cancel")
def cancel_api(
    id: int,
    db: Session = Depends(get_db)
):
    return cancel_escalation(
        db,
        id
    )