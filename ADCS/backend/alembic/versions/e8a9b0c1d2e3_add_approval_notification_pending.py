"""add approval_notification_pending to users

Revision ID: e8a9b0c1d2e3
Revises: d6e3b4c5a7f8
Create Date: 2026-12-15
"""
from alembic import op
import sqlalchemy as sa

revision = "e8a9b0c1d2e3"
down_revision = "d6e3b4c5a7f8"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "users",
        sa.Column("approval_notification_pending", sa.Boolean(), server_default=sa.false(), nullable=False),
    )


def downgrade() -> None:
    op.drop_column("users", "approval_notification_pending")
