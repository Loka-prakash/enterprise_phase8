"""add notification type and priority

Revision ID: 8429278ff792
Revises: 1b050cdaa2bc
Create Date: 2026-06-17 14:12:06.424863

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '8429278ff792'
down_revision: Union[str, Sequence[str], None] = '1b050cdaa2bc'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade():

    op.add_column(
        "notifications",
        sa.Column(
            "notification_type",
            sa.String(length=50),
            nullable=False,
            server_default="general"
        )
    )

    op.add_column(
        "notifications",
        sa.Column(
            "priority",
            sa.String(length=20),
            nullable=False,
            server_default="medium"
        )
    )


def downgrade():

    op.drop_column(
        "notifications",
        "priority"
    )

    op.drop_column(
        "notifications",
        "notification_type"
    )
