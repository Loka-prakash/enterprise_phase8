from datetime import datetime

from sqlalchemy import (
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
    func
)

from sqlalchemy.orm import (
    Mapped,
    mapped_column
)

from app.db.database import Base


class ApprovalEscalation(Base):

    __tablename__ = "approval_escalations"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True
    )

    approval_id: Mapped[int] = mapped_column(
        ForeignKey("approvals.id"),
        nullable=False
    )

    escalated_from: Mapped[int] = mapped_column(
        ForeignKey("users.id"),
        nullable=False
    )

    escalated_to: Mapped[int] = mapped_column(
        ForeignKey("users.id"),
        nullable=False
    )

    reason: Mapped[str] = mapped_column(
        Text,
        nullable=False
    )

    escalation_level: Mapped[int] = mapped_column(
        Integer,
        default=1
    )

    status: Mapped[str] = mapped_column(
        String(50),
        default="pending"
    )

    escalated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    resolved_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True
    )