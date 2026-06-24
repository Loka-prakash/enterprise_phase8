from datetime import datetime

from sqlalchemy import (
    Boolean,
    DateTime,
    ForeignKey,
    Integer,
    func
)

from sqlalchemy.orm import (
    Mapped,
    mapped_column,
    relationship
)

from app.db.database import Base


class NotificationPreference(Base):
    __tablename__ = "notification_preferences"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True
    )

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id"),
        nullable=False
    )

    in_app_enabled: Mapped[bool] = mapped_column(
        Boolean,
        default=True
    )

    email_enabled: Mapped[bool] = mapped_column(
        Boolean,
        default=True
    )

    task_notifications: Mapped[bool] = mapped_column(
        Boolean,
        default=True
    )

    approval_notifications: Mapped[bool] = mapped_column(
        Boolean,
        default=True
    )

    escalation_notifications: Mapped[bool] = mapped_column(
        Boolean,
        default=True
    )

    document_notifications: Mapped[bool] = mapped_column(
        Boolean,
        default=True
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )

    user = relationship(
        "User"
    )