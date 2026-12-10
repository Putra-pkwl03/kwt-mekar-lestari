from datetime import date
from typing import Literal

from pydantic import BaseModel, Field, field_validator


def normalize_slot(value: str) -> str:
    normalized = value.strip().lower()
    aliases = {"pagi": "morning", "siang": "afternoon", "sore": "afternoon"}
    normalized = aliases.get(normalized, normalized)
    if normalized not in {"morning", "afternoon"}:
        raise ValueError("slot harus morning/pagi atau afternoon/siang")
    return normalized


class VisitCreate(BaseModel):
    visitor_name: str = Field(min_length=2, max_length=160)
    institution: str | None = Field(default=None, max_length=180)
    visit_type: Literal["education", "institution", "general", "edukasi", "instansi_kampus", "umum"]
    participant_count: int = Field(ge=1, le=200)
    phone: str = Field(min_length=7, max_length=40)
    preferred_date: date
    preferred_slot: str

    @field_validator("preferred_slot")
    @classmethod
    def validate_preferred_slot(cls, value: str) -> str:
        return normalize_slot(value)


class VisitDecision(BaseModel):
    decision: Literal["approve", "postpone", "reject"]
    new_date: date | None = None
    new_slot: str | None = None
    admin_note: str | None = Field(default=None, max_length=1000)

    @field_validator("new_slot")
    @classmethod
    def validate_new_slot(cls, value: str | None) -> str | None:
        return normalize_slot(value) if value else None


class VisitBlockCreate(BaseModel):
    blocked_date: date
    blocked_slot: str | None = None
    note: str = Field(min_length=2, max_length=240)

    @field_validator("blocked_slot")
    @classmethod
    def validate_blocked_slot(cls, value: str | None) -> str | None:
        return normalize_slot(value) if value else None


class SoilProfileUpdate(BaseModel):
    soil_moisture: str = Field(min_length=2, max_length=40)
    soil_condition: str = Field(min_length=2, max_length=40)
    growth_stage: str = Field(min_length=2, max_length=40)
    organic_preference: str = Field(min_length=2, max_length=80)