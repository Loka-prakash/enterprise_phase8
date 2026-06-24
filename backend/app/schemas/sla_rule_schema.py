from datetime import datetime

from pydantic import BaseModel
from pydantic import ConfigDict


class SlaRuleCreate(BaseModel):

    module_name: str

    priority: str

    allowed_hours: int

    escalation_enabled: bool = True

    escalation_after_hours: int

    is_active: bool = True


class SlaRuleUpdate(BaseModel):

    module_name: str

    priority: str

    allowed_hours: int

    escalation_enabled: bool

    escalation_after_hours: int

    is_active: bool


class SlaRuleResponse(BaseModel):

    id: int

    module_name: str

    priority: str

    allowed_hours: int

    escalation_enabled: bool

    escalation_after_hours: int

    is_active: bool

    created_by: int

    created_at: datetime

    updated_at: datetime

    model_config = ConfigDict(
        from_attributes=True
    )