"""create sla rules table

Revision ID: 8b6511104688
Revises: d6e7f8a9b0c2
Create Date: 2026-06-16 12:39:19.730270

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '8b6511104688'
down_revision: Union[str, Sequence[str], None] = 'd6e7f8a9b0c2'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:

    op.create_table(
        "sla_rules",

        sa.Column(
            "id",
            sa.Integer(),
            primary_key=True
        ),

        sa.Column(
            "module_name",
            sa.String(100),
            nullable=False
        ),

        sa.Column(
            "priority",
            sa.String(50),
            nullable=False
        ),

        sa.Column(
            "allowed_hours",
            sa.Integer(),
            nullable=False
        ),

        sa.Column(
            "escalation_enabled",
            sa.Boolean(),
            nullable=False,
            server_default=sa.text("1")
        ),

        sa.Column(
            "escalation_after_hours",
            sa.Integer(),
            nullable=False
        ),

        sa.Column(
            "is_active",
            sa.Boolean(),
            nullable=False,
            server_default=sa.text("1")
        ),

        sa.Column(
            "created_by",
            sa.Integer(),
            sa.ForeignKey("users.id"),
            nullable=False
        ),

        sa.Column(
            "created_at",
            sa.DateTime(),
            nullable=False
        ),

        sa.Column(
            "updated_at",
            sa.DateTime(),
            nullable=False
        )
    )


def downgrade() -> None:

    op.drop_table(
        "sla_rules"
    )
