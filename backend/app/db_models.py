from datetime import date, datetime

from sqlalchemy import Boolean, Date, DateTime, Float, Integer, String, Text, func
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Base(DeclarativeBase):
    pass


class PlantAnalysis(Base):
    __tablename__ = "plant_analyses"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    image_url: Mapped[str] = mapped_column(String(512), nullable=False)
    detected_label: Mapped[str] = mapped_column(String(160), nullable=False)
    confidence: Mapped[float] = mapped_column(Float, nullable=False)
    weather_summary: Mapped[str] = mapped_column(String(500), nullable=False)
    fertilizer_recommendation: Mapped[dict] = mapped_column(JSONB, nullable=False)
    notes: Mapped[str] = mapped_column(Text, nullable=False, default="")
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )


class SoilProfile(Base):
    __tablename__ = "soil_profiles"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    soil_moisture: Mapped[str] = mapped_column(String(40), nullable=False, default="lembap")
    soil_condition: Mapped[str] = mapped_column(String(40), nullable=False, default="gembur")
    growth_stage: Mapped[str] = mapped_column(String(40), nullable=False, default="vegetatif")
    organic_preference: Mapped[str] = mapped_column(
        String(80), nullable=False, default="pupuk_kwt"
    )


class VisitSchedule(Base):
    __tablename__ = "visit_schedules"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    booking_code: Mapped[str] = mapped_column(String(20), unique=True, index=True, nullable=True)
    visitor_name: Mapped[str] = mapped_column(String(160), nullable=False)
    institution: Mapped[str | None] = mapped_column(String(180))
    visit_type: Mapped[str] = mapped_column(String(40), nullable=False)
    participant_count: Mapped[int] = mapped_column(Integer, nullable=False)
    phone: Mapped[str] = mapped_column(String(40), nullable=False)
    preferred_date: Mapped[date] = mapped_column(Date, nullable=False)
    preferred_slot: Mapped[str] = mapped_column(String(20), nullable=False)
    recommended_date: Mapped[date | None] = mapped_column(Date)
    recommended_slot: Mapped[str | None] = mapped_column(String(20))
    assigned_date: Mapped[date | None] = mapped_column(Date)
    assigned_slot: Mapped[str | None] = mapped_column(String(20))
    queue_order: Mapped[int | None] = mapped_column(Integer)
    priority_score: Mapped[int | None] = mapped_column(Integer)
    conflict_warning: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    recommendation_reason: Mapped[str] = mapped_column(Text, nullable=False, default="")
    status: Mapped[str] = mapped_column(String(20), nullable=False, default="pending", index=True)
    admin_note: Mapped[str] = mapped_column(Text, nullable=False, default="")
    decided_via: Mapped[str | None] = mapped_column(String(20))
    decided_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )


class VisitBlock(Base):
    __tablename__ = "visit_blocks"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    blocked_date: Mapped[date] = mapped_column(Date, nullable=False, index=True)
    blocked_slot: Mapped[str | None] = mapped_column(String(20))
    note: Mapped[str] = mapped_column(String(240), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )