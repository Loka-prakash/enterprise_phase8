"""enhance audit logs

Revision ID: 1b050cdaa2bc
Revises: a180a82897bd
Create Date: 2026-06-17 13:50:09.380856

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '1b050cdaa2bc'
down_revision: Union[str, Sequence[str], None] = 'a180a82897bd'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade():

    op.add_column(
        "audit_logs",
        sa.Column(
            "module_name",
            sa.String(100),
            nullable=True
        )
    )

    op.add_column(
        "audit_logs",
        sa.Column(
            "action_type",
            sa.String(100),
            nullable=True
        )
    )

    op.add_column(
        "audit_logs",
        sa.Column(
            "record_id",
            sa.Integer(),
            nullable=True
        )
    )

    op.add_column(
        "audit_logs",
        sa.Column(
            "old_data",
            sa.Text(),
            nullable=True
        )
    )

    op.add_column(
        "audit_logs",
        sa.Column(
            "new_data",
            sa.Text(),
            nullable=True
        )
    )

    op.add_column(
        "audit_logs",
        sa.Column(
            "ip_address",
            sa.String(100),
            nullable=True
        )
    )

    op.add_column(
        "audit_logs",
        sa.Column(
            "user_agent",
            sa.Text(),
            nullable=True
        )
    )


def downgrade():

    op.drop_column(
        "audit_logs",
        "user_agent"
    )

    op.drop_column(
        "audit_logs",
        "ip_address"
    )

    op.drop_column(
        "audit_logs",
        "new_data"
    )

    op.drop_column(
        "audit_logs",
        "old_data"
    )

    op.drop_column(
        "audit_logs",
        "record_id"
    )

    op.drop_column(
        "audit_logs",
        "action_type"
    )

    op.drop_column(
        "audit_logs",
        "module_name"
    )


 
