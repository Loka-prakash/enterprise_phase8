"""create sla tracking table

Revision ID: ff67fedbdfb5
Revises: 8b6511104688
Create Date: 2026-06-16 12:43:40.310534

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'ff67fedbdfb5'
down_revision: Union[str, Sequence[str], None] = '8b6511104688'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:

    op.create_table(
        "sla_tracking",

        sa.Column(
            "id",
            sa.Integer(),
            primary_key=True
        ),

        sa.Column(
            "module_name",
            sa.String(50),
            nullable=False
        ),

        sa.Column(
            "record_id",
            sa.Integer(),
            nullable=False
        ),

        sa.Column(
            "sla_rule_id",
            sa.Integer(),
            sa.ForeignKey(
                "sla_rules.id"
            ),
            nullable=False
        ),

        sa.Column(
            "start_time",
            sa.DateTime(),
            nullable=False
        ),

        sa.Column(
            "due_time",
            sa.DateTime(),
            nullable=False
        ),

        sa.Column(
            "completed_time",
            sa.DateTime(),
            nullable=True
        ),

        sa.Column(
            "status",
            sa.String(50),
            nullable=False
        ),

        sa.Column(
            "breach_reason",
            sa.Text(),
            nullable=True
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
        "sla_tracking"
    )
