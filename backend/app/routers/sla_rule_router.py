from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.deps import get_db
from app.core.dependencies import get_current_user

from app.schemas.sla_rule_schema import (
    SlaRuleCreate,
    SlaRuleUpdate,
    SlaRuleResponse
)

from app.services.sla_rule_service import (
    create_sla_rule,
    get_sla_rules,
    get_sla_rule,
    update_sla_rule,
    delete_sla_rule
)

router = APIRouter(
    prefix="/sla-rules",
    tags=["SLA Rules"]
)


@router.post(
    "",
    response_model=SlaRuleResponse
)
def create_sla_rule_api(
    payload: SlaRuleCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    return create_sla_rule(
        db,
        payload,
        current_user
    )


@router.get(
    "",
    response_model=list[SlaRuleResponse]
)
def get_sla_rules_api(
    db: Session = Depends(get_db)
):
    return get_sla_rules(db)


@router.get(
    "/{rule_id}",
    response_model=SlaRuleResponse
)
def get_sla_rule_api(
    rule_id: int,
    db: Session = Depends(get_db)
):
    return get_sla_rule(
        db,
        rule_id
    )


@router.put(
    "/{rule_id}",
    response_model=SlaRuleResponse
)
def update_sla_rule_api(
    rule_id: int,
    payload: SlaRuleUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    return update_sla_rule(
        db,
        rule_id,
        payload,
        current_user
    )


@router.delete(
    "/{rule_id}"
)
def delete_sla_rule_api(
    rule_id: int,
    db: Session = Depends(get_db)
):
    return delete_sla_rule(
        db,
        rule_id
    )