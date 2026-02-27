"""initial schema

Revision ID: 001
Revises:
Create Date: 2026-02-27
"""
from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "001"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "entries",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column(
            "created_at",
            sa.TIMESTAMP(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.TIMESTAMP(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column("entry_date", sa.Date(), nullable=False),
        sa.Column("text", sa.Text(), nullable=False),
        sa.Column("emoji", sa.Text(), nullable=True),
        sa.Column("star_rating", sa.SmallInteger(), nullable=True),
        sa.Column("ai_mood_label", sa.Text(), nullable=True),
        sa.Column("ai_insight", sa.Text(), nullable=True),
        sa.Column("divergence_flag", sa.Boolean(), nullable=False, server_default="false"),
        sa.Column("divergence_note", sa.Text(), nullable=True),
        sa.CheckConstraint("star_rating BETWEEN 1 AND 5", name="star_rating_range"),
    )

    op.create_table(
        "digests",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column(
            "created_at",
            sa.TIMESTAMP(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column("digest_type", sa.Text(), nullable=False),
        sa.Column("period_start", sa.Date(), nullable=False),
        sa.Column("period_end", sa.Date(), nullable=False),
        sa.Column("narrative", sa.Text(), nullable=True),
        sa.Column("three_words", sa.Text(), nullable=True),
        sa.Column("pattern_obs", sa.Text(), nullable=True),
        sa.Column("best_moment", sa.Text(), nullable=True),
        sa.Column("observation", sa.Text(), nullable=True),
        sa.Column("strength", sa.Text(), nullable=True),
        sa.Column("nudge", sa.Text(), nullable=True),
        sa.Column(
            "raw_entry_ids",
            postgresql.ARRAY(postgresql.UUID(as_uuid=True)),
            nullable=True,
        ),
    )

    op.create_table(
        "trigger_insights",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column(
            "created_at",
            sa.TIMESTAMP(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column("insight_type", sa.Text(), nullable=False),
        sa.Column("insight_text", sa.Text(), nullable=False),
        sa.Column("computed_at", sa.Date(), nullable=False),
    )


def downgrade() -> None:
    op.drop_table("trigger_insights")
    op.drop_table("digests")
    op.drop_table("entries")
