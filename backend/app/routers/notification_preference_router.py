from app.core.dependencies import get_current_user
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.deps import get_db

from app.core.dependencies import get_current_user

from app.schemas.notification_preference_schema import (
    NotificationPreferenceUpdate
)

from app.services.notification_preference_service import (
    create_default_preferences,
    get_my_preferences,
    update_my_preferences
)

router = APIRouter(
    prefix="/notification-preferences",
    tags=["Notification Preferences"]
)


@router.get("/me")
def view_my_preferences(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    return get_my_preferences(
        db,
        current_user.id
    )


@router.put("/me")
def update_preferences(
    data: NotificationPreferenceUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    return update_my_preferences(
        db,
        current_user.id,
        data
    )


@router.post("/default/{user_id}")
def create_defaults(
    user_id: int,
    db: Session = Depends(get_db)
):
    return create_default_preferences(
        db,
        user_id
    )