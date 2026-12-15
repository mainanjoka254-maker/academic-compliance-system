"""add attempts to email verification tokens

Revision ID: d6e3b4c5a7f8
Revises: c5f8a2b3e1d4
Create Date: 2026-12-15 00:00:00.000000

"""
from alembic import op
import sqlalchemy as sa


revision = 'd6e3b4c5a7f8'
down_revision = 'c5f8a2b3e1d4'
branch_labels = None
depends_on = None


def upgrade():
    op.add_column(
        'email_verification_tokens',
        sa.Column('attempts', sa.Integer(), nullable=False, server_default='0'),
    )


def downgrade():
    op.drop_column('email_verification_tokens', 'attempts')
