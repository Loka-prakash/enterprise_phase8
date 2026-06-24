from datetime import datetime

from sqlalchemy import (
    String,
    Integer,
    DateTime,
    ForeignKey,
    Text
)

from sqlalchemy.orm import (
    Mapped,
    mapped_column,
    relationship
)
from app.models.sla_rule_model import SLARule
from app.db.database import Base


class SLATracking(Base):

    __tablename__ = "sla_tracking"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True
    )

    module_name: Mapped[str] = mapped_column(
        String(50)
    )

    record_id: Mapped[int] = mapped_column(
        Integer
    )

    sla_rule_id: Mapped[int] = mapped_column(
        ForeignKey("sla_rules.id")
    )

    start_time: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow
    )

    due_time: Mapped[datetime] = mapped_column(
        DateTime
    )

    completed_time: Mapped[datetime | None] = mapped_column(
        DateTime,
        nullable=True
    )

    status: Mapped[str] = mapped_column(
        String(30),
        default="active"
    )

    breach_reason: Mapped[str | None] = mapped_column(
        Text,
        nullable=True
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow
    )

    sla_rule = relationship(
    SLARule
)