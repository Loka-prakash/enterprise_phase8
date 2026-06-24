from alembic import op
import sqlalchemy as sa

revision = "90a6fd3d098b"
down_revision = "58d1ce9a2e3e"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "approval_delegations",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("delegator_id", sa.Integer(), sa.ForeignKey("users.id"), nullable=False),
        sa.Column("delegatee_id", sa.Integer(), sa.ForeignKey("users.id"), nullable=False),
        sa.Column("start_date", sa.DateTime(), nullable=False),
        sa.Column("end_date", sa.DateTime(), nullable=False),
        sa.Column("reason", sa.Text(), nullable=False),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default="1"),
        sa.Column("created_at", sa.DateTime(), server_default=sa.func.now())
    )


def downgrade() -> None:
    op.drop_table("approval_delegations")
