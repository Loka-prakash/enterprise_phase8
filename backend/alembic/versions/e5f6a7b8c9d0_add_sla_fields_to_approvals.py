"""add sla fields to approvals

Revision ID: e5f6a7b8c9d0
Revises: c8978a27a912
Create Date: 2026-06-24 10:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'e5f6a7b8c9d0'
down_revision: Union[str, Sequence[str], None] = 'c8978a27a912'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade():
    op.add_column(
        "approvals",
        sa.Column(
            "sla_status",
            sa.String(50),
            nullable=True
        )
    )

    op.add_column(
        "approvals",
        sa.Column(
            "sla_due_time",
            sa.DateTime(),
            nullable=True
        )
    )

    op.add_column(
        "approvals",
        sa.Column(
            "is_escalated",
            sa.Boolean(),
            server_default="0"
        )
    )

    op.add_column(
        "approvals",
        sa.Column(
            "current_escalation_to",
            sa.Integer(),
            nullable=True
        )
    )

    op.create_foreign_key(
        "fk_approvals_current_escalation_to_users",
        "approvals",
        "users",
        ["current_escalation_to"],
        ["id"]
    )


def downgrade():
    op.drop_constraint(
        "fk_approvals_current_escalation_to_users",
        "approvals",
        type_="foreignkey"
    )

    op.drop_column(
        "approvals",
        "current_escalation_to"
    )

    op.drop_column(
        "approvals",
        "is_escalated"
    )

    op.drop_column(
        "approvals",
        "sla_due_time"
    )

    op.drop_column(
        "approvals",
        "sla_status"
    )
