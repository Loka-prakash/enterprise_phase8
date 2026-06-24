from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models.notification_preference_model import NotificationPreference
from app.schemas.notification_preference_schema import (
    NotificationPreferenceUpdate
)


def create_default_preferences(
    db: Session,
    user_id: int
):

    existing = db.query(
        NotificationPreference
    ).filter(
        NotificationPreference.user_id == user_id
    ).first()

    if existing:
        return existing

    preference = NotificationPreference(
        user_id=user_id,
        in_app_enabled=True,
        email_enabled=True,
        task_notifications=True,
        approval_notifications=True,
        escalation_notifications=True,
        document_notifications=True
    )

    db.add(preference)

    db.commit()

    db.refresh(preference)

    return preference


def get_my_preferences(
    db: Session,
    user_id: int
):

    preference = db.query(
        NotificationPreference
    ).filter(
        NotificationPreference.user_id == user_id
    ).first()

    if not preference:
        return create_default_preferences(db, user_id)

    return preference


def update_my_preferences(
    db: Session,
    user_id: int,
    data: NotificationPreferenceUpdate
):

    preference = db.query(
        NotificationPreference
    ).filter(
        NotificationPreference.user_id == user_id
    ).first()

    if not preference:
        preference = create_default_preferences(db, user_id)

    preference.in_app_enabled = data.in_app_enabled
    preference.email_enabled = data.email_enabled
    preference.task_notifications = data.task_notifications
    preference.approval_notifications = data.approval_notifications
    preference.escalation_notifications = data.escalation_notifications
    preference.document_notifications = data.document_notifications

    db.commit()

    db.refresh(preference)

    return preference