"""add exam sessions timetable

Revision ID: c5f8a2b3e1d4
Revises: b4e2c1d9f0a1
Create Date: 2026-11-22 00:00:00.000000

"""
from alembic import op
import sqlalchemy as sa


revision = 'c5f8a2b3e1d4'
down_revision = 'b4e2c1d9f0a1'
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        'exam_sessions',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('institution_id', sa.Integer(), nullable=False, index=True),
        sa.Column('course_id', sa.Integer(), nullable=False, index=True),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('exam_type', sa.String(length=50), nullable=False),
        sa.Column('scheduled_date', sa.Date(), nullable=False, index=True),
        sa.Column('start_time', sa.String(length=10), nullable=False),
        sa.Column('end_time', sa.String(length=10), nullable=False),
        sa.Column('duration_minutes', sa.Integer(), nullable=False),
        sa.Column('venue', sa.String(length=255), nullable=True),
        sa.Column('instructions', sa.Text(), nullable=True),
        sa.Column('is_published', sa.Boolean(), nullable=False, server_default=sa.false(), index=True),
        sa.Column('created_by', sa.Integer(), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(['course_id'], ['courses.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['created_by'], ['users.id'], ondelete='SET NULL'),
        sa.ForeignKeyConstraint(['institution_id'], ['institutions.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
        mysql_engine='InnoDB',
    )
    op.create_index('ix_exam_sessions_id', 'exam_sessions', ['id'], unique=False)
    op.create_index('ix_exam_sessions_institution_id', 'exam_sessions', ['institution_id'], unique=False)
    op.create_index('ix_exam_sessions_course_id', 'exam_sessions', ['course_id'], unique=False)
    op.create_index('ix_exam_sessions_scheduled_date', 'exam_sessions', ['scheduled_date'], unique=False)
    op.create_index('ix_exam_sessions_is_published', 'exam_sessions', ['is_published'], unique=False)


def downgrade():
    op.drop_index('ix_exam_sessions_is_published', table_name='exam_sessions')
    op.drop_index('ix_exam_sessions_scheduled_date', table_name='exam_sessions')
    op.drop_index('ix_exam_sessions_course_id', table_name='exam_sessions')
    op.drop_index('ix_exam_sessions_institution_id', table_name='exam_sessions')
    op.drop_index('ix_exam_sessions_id', table_name='exam_sessions')
    op.drop_table('exam_sessions')
