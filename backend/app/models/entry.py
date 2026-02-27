import uuid
from datetime import date, datetime

from sqlalchemy import ARRAY, Boolean, Date, SmallInteger, Text, Timestamp, Uuid, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class Entry(Base):
    __tablename__ = "entries"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    created_at: Mapped[datetime] = mapped_column(
        Timestamp(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        Timestamp(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )
    entry_date: Mapped[date] = mapped_column(Date, nullable=False)
    text: Mapped[str] = mapped_column(Text, nullable=False)
    emoji: Mapped[str | None] = mapped_column(Text, nullable=True)
    star_rating: Mapped[int | None] = mapped_column(SmallInteger, nullable=True)

    # AI analysis (FR4)
    ai_mood_label: Mapped[str | None] = mapped_column(Text, nullable=True)
    ai_insight: Mapped[str | None] = mapped_column(Text, nullable=True)

    # Divergence (FR5)
    divergence_flag: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    divergence_note: Mapped[str | None] = mapped_column(Text, nullable=True)


class Digest(Base):
    __tablename__ = "digests"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    created_at: Mapped[datetime] = mapped_column(
        Timestamp(timezone=True), server_default=func.now(), nullable=False
    )
    digest_type: Mapped[str] = mapped_column(Text, nullable=False)  # 'weekly' | 'monthly'
    period_start: Mapped[date] = mapped_column(Date, nullable=False)
    period_end: Mapped[date] = mapped_column(Date, nullable=False)

    # FR10 weekly fields
    narrative: Mapped[str | None] = mapped_column(Text, nullable=True)
    three_words: Mapped[str | None] = mapped_column(Text, nullable=True)
    pattern_obs: Mapped[str | None] = mapped_column(Text, nullable=True)
    best_moment: Mapped[str | None] = mapped_column(Text, nullable=True)

    # FR12 monthly-only fields
    observation: Mapped[str | None] = mapped_column(Text, nullable=True)
    strength: Mapped[str | None] = mapped_column(Text, nullable=True)
    nudge: Mapped[str | None] = mapped_column(Text, nullable=True)

    raw_entry_ids: Mapped[list[uuid.UUID] | None] = mapped_column(
        ARRAY(Uuid), nullable=True
    )


class TriggerInsight(Base):
    __tablename__ = "trigger_insights"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    created_at: Mapped[datetime] = mapped_column(
        Timestamp(timezone=True), server_default=func.now(), nullable=False
    )
    insight_type: Mapped[str] = mapped_column(Text, nullable=False)  # 'high' | 'low'
    insight_text: Mapped[str] = mapped_column(Text, nullable=False)
    computed_at: Mapped[date] = mapped_column(Date, nullable=False)
