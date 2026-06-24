from datetime import datetime

from fastapi import (
    APIRouter,
    Depends
)

from fastapi_pagination import Page

from fastapi_pagination.ext.sqlalchemy import paginate

from sqlalchemy.orm import Session

from app.core.dependencies import (
    require_admin
)

from app.db.deps import get_db

from app.schemas.audit_log_schema import (
    AuditLogResponse
)

from app.services.audit_log_service import (
    get_audit_logs_statement,
    get_audit_log_by_id,
    get_audit_logs_by_module,
    get_audit_logs_by_user,
    get_audit_logs_by_date_range
)

router = APIRouter(

    prefix="/audit-logs",

    tags=["Audit Logs"]
)


@router.get(
    "/",
    response_model=Page[AuditLogResponse]
)
def get_audit_logs_api(

    db: Session = Depends(get_db),

    current_user=Depends(
        require_admin
    )
):

    return paginate(
        db,
        get_audit_logs_statement()
    )


@router.get(
    "/{id}",
    response_model=AuditLogResponse
)
def get_audit_log_api(

    id: int,

    db: Session = Depends(get_db),

    current_user=Depends(
        require_admin
    )
):

    return get_audit_log_by_id(
        db,
        id
    )


@router.get(
    "/module/{module_name}",
    response_model=list[AuditLogResponse]
)
def get_module_logs_api(

    module_name: str,

    db: Session = Depends(get_db),

    current_user=Depends(
        require_admin
    )
):

    return get_audit_logs_by_module(
        db,
        module_name
    )


@router.get(
    "/user/{user_id}",
    response_model=list[AuditLogResponse]
)
def get_user_logs_api(

    user_id: int,

    db: Session = Depends(get_db),

    current_user=Depends(
        require_admin
    )
):

    return get_audit_logs_by_user(
        db,
        user_id
    )


@router.get(
    "/date-range",
    response_model=list[AuditLogResponse]
)
def get_date_range_logs_api(

    start_date: datetime,

    end_date: datetime,

    db: Session = Depends(get_db),

    current_user=Depends(
        require_admin
    )
):

    return get_audit_logs_by_date_range(
        db,
        start_date,
        end_date
    )