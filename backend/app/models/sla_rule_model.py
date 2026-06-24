from datetime import datetime

from sqlalchemy import (
    Boolean,
    DateTime,
    ForeignKey,
    Integer,
    String,
    func
)

from sqlalchemy.orm import (
    Mapped,
    mapped_column
)

from app.db.database import Base


class SLARule(Base):

    __tablename__ = "sla_rules"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True
    )

    module_name: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )

    priority: Mapped[str] = mapped_column(
        String(50),
        nullable=False
    )

    allowed_hours: Mapped[int] = mapped_column(
        Integer,
        nullable=False
    )

    escalation_enabled: Mapped[bool] = mapped_column(
        Boolean,
        default=True
    )

    escalation_after_hours: Mapped[int] = mapped_column(
        Integer,
        nullable=False
    )

    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True
    )

    created_by: Mapped[int] = mapped_column(
        ForeignKey("users.id"),
        nullable=False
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