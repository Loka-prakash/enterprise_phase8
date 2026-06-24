from datetime import datetime
from typing import Optional

from pydantic import BaseModel, computed_field


class ApprovalDelegationCreate(BaseModel):

    delegatee_id: int
    start_date: datetime
    end_date: datetime
    reason: str


class ApprovalDelegationResponse(BaseModel):

    id: int
    delegator_id: int
    delegatee_id: int
    start_date: datetime
    end_date: datetime
    reason: str
    is_active: bool
    created_at: datetime
    delegator_name: Optional[str] = None
    delegatee_name: Optional[str] = None

    @computed_field
    @property
    def status(self) -> str:
        return "active" if self.is_active else "cancelled"

    class Config:
        from_attributes = True