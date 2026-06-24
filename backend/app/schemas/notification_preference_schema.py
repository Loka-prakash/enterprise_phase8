from datetime import datetime

from pydantic import BaseModel


class NotificationPreferenceBase(BaseModel):

    in_app_enabled: bool = True

    email_enabled: bool = True

    task_notifications: bool = True

    approval_notifications: bool = True

    escalation_notifications: bool = True

    document_notifications: bool = True


class NotificationPreferenceCreate(
    NotificationPreferenceBase
):

    user_id: int


class NotificationPreferenceUpdate(
    NotificationPreferenceBase
):
    pass


class NotificationPreferenceResponse(
    NotificationPreferenceBase
):

    id: int

    user_id: int

    created_at: datetime

    updated_at: datetime

    class Config:

        from_attributes = True