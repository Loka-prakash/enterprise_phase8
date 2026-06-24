"""add sla fields to tasks

Revision ID: c8978a27a912
Revises: 8429278ff792
Create Date: 2026-06-22 15:43:35.933381

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'c8978a27a912'
down_revision: Union[str, Sequence[str], None] = '8429278ff792'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade():
    op.add_column(
        "tasks",
        sa.Column(
            "sla_status",
            sa.String(50),
            nullable=True
        )
    )

    op.add_column(
        "tasks",
        sa.Column(
            "sla_due_time",
            sa.DateTime(),
            nullable=True
        )
    )

    op.add_column(
        "tasks",
        sa.Column(
            "is_sla_breached",
            sa.Boolean(),
            server_default="0"
        )
    )


def downgrade():
    op.drop_column(
        "tasks",
        "is_sla_breached"
    )

    op.drop_column(
        "tasks",
        "sla_due_time"
    )

    op.drop_column(
        "tasks",
        "sla_status"
    )
