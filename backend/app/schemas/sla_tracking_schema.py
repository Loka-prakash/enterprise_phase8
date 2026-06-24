from datetime import datetime

from pydantic import BaseModel


class SLACompleteRequest(BaseModel):

    breach_reason: str | None = None


class SLATrackingResponse(BaseModel):

    id: int

    module_name: str

    record_id: int

    sla_rule_id: int

    start_time: datetime

    due_time: datetime

    completed_time: datetime | None = None

    status: str

    breach_reason: str | None = None

    created_at: datetime

    updated_at: datetime

    class Config:

        from_attributes = True