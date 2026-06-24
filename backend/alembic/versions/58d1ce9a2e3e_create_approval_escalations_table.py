"""create approval escalations table

Revision ID: 58d1ce9a2e3e
Revises: ff67fedbdfb5
Create Date: 2026-06-16 13:41:43.937895

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import mysql

# revision identifiers, used by Alembic.
revision: str = '58d1ce9a2e3e'
down_revision: Union[str, Sequence[str], None] = 'ff67fedbdfb5'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:

    op.create_table(
        "approval_escalations",

        sa.Column(
            "id",
            sa.Integer(),
            primary_key=True
        ),

        sa.Column(
            "approval_id",
            sa.Integer(),
            sa.ForeignKey("approvals.id"),
            nullable=False
        ),

        sa.Column(
            "escalated_from",
            sa.Integer(),
            sa.ForeignKey("users.id"),
            nullable=False
        ),

        sa.Column(
            "escalated_to",
            sa.Integer(),
            sa.ForeignKey("users.id"),
            nullable=False
        ),

        sa.Column(
            "reason",
            sa.Text(),
            nullable=False
        ),

        sa.Column(
            "escalation_level",
            sa.Integer(),
            nullable=False
        ),

        sa.Column(
            "status",
            sa.String(50),
            nullable=False
        ),

        sa.Column(
            "escalated_at",
            sa.DateTime(),
            nullable=False
        ),

        sa.Column(
            "resolved_at",
            sa.DateTime(),
            nullable=True
        )
    )
  


def downgrade() -> None:

    op.drop_table("approval_escalations")
