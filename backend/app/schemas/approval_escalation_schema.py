from datetime import datetime

from pydantic import BaseModel, field_validator


class ApprovalEscalationCreate(BaseModel):

    approval_id: int
    escalated_to: int
    reason: str
    escalation_level: int = 1


class ApprovalEscalationResponse(BaseModel):

    id: int
    approval_id: int
    escalated_from: int
    escalated_to: int
    escalated_from_name: str | None = None
    escalated_to_name: str | None = None
    reason: str
    escalation_level: int | None = None
    level: int | None = None
    status: str
    escalated_at: datetime | None = None
    resolved_at: datetime | None = None

    @field_validator("level", mode="before")
    @classmethod
    def set_level(cls, v, info):
        return v if v is not None else info.data.get("escalation_level")

    class Config:
        from_attributes = True