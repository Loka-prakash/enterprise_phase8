"""create notification preferences table

Revision ID: a180a82897bd
Revises: 90a6fd3d098b
Create Date: 2026-06-17 13:26:43.401806

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'a180a82897bd'
down_revision: Union[str, Sequence[str], None] = '90a6fd3d098b'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "notification_preferences",

        sa.Column(
            "id",
            sa.Integer(),
            primary_key=True
        ),

        sa.Column(
            "user_id",
            sa.Integer(),
            sa.ForeignKey("users.id"),
            nullable=False
        ),

        sa.Column(
            "in_app_enabled",
            sa.Boolean(),
            nullable=False,
            server_default="1"
        ),

        sa.Column(
            "email_enabled",
            sa.Boolean(),
            nullable=False,
            server_default="1"
        ),

        sa.Column(
            "task_notifications",
            sa.Boolean(),
            nullable=False,
            server_default="1"
        ),

        sa.Column(
            "approval_notifications",
            sa.Boolean(),
            nullable=False,
            server_default="1"
        ),

        sa.Column(
            "escalation_notifications",
            sa.Boolean(),
            nullable=False,
            server_default="1"
        ),

        sa.Column(
            "document_notifications",
            sa.Boolean(),
            nullable=False,
            server_default="1"
        ),

        sa.Column(
            "created_at",
            sa.DateTime(),
            server_default=sa.func.now()
        ),

        sa.Column(
            "updated_at",
            sa.DateTime(),
            server_default=sa.func.now()
        )
    )


def downgrade() -> None:
    op.drop_table("notification_preferences")
