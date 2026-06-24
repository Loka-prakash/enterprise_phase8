from fastapi import APIRouter, Depends, HTTPException

from sqlalchemy.orm import Session

from app.db.deps import get_db
from app.core.dependencies import get_current_user

from app.schemas.approval_delegation_schema import (
    ApprovalDelegationCreate,
    ApprovalDelegationResponse
)

from app.services.approval_delegation_service import (
    create_delegation,
    get_my_delegations,
    get_active_delegations,
    cancel_delegation
)

router = APIRouter(
    prefix="/approval-delegations",
    tags=["Approval Delegations"]
)


@router.post(
    "",
    response_model=ApprovalDelegationResponse
)
def create_approval_delegation(
    data: ApprovalDelegationCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    return create_delegation(
        db,
        data,
        current_user.id
    )


@router.get("/me", response_model=list[ApprovalDelegationResponse])
def my_delegations(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    return get_my_delegations(
        db,
        current_user.id
    )


@router.get("/active", response_model=list[ApprovalDelegationResponse])
def active_delegations(
    db: Session = Depends(get_db)
):
    return get_active_delegations(db)


@router.put("/{id}/cancel", response_model=ApprovalDelegationResponse)
def cancel(
    id: int,
    db: Session = Depends(get_db)
):
    result = cancel_delegation(db, id)
    if not result:
        raise HTTPException(status_code=404, detail="Delegation not found")
    return result