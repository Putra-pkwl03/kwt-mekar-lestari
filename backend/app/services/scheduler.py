import os
from collections import defaultdict
from datetime import date, timedelta

from sqlalchemy import select, text
from sqlalchemy.orm import Session

from app.db_models import VisitBlock, VisitSchedule

SLOTS = ("morning", "afternoon")
VISIT_TYPE_PRIORITY = {
    "education": 15,
    "edukasi": 15,
    "institution": 10,
    "instansi_kampus": 10,
    "general": 5,
    "umum": 5,
}


def _read_limit(name: str, default: int) -> int:
    try:
        return max(1, int(os.getenv(name, default)))
    except (TypeError, ValueError):
        return default


class VisitScheduler:
    def __init__(self):
        self.max_per_day = _read_limit("KWT_VISIT_MAX_PER_DAY", 2)
        self.max_per_slot = _read_limit("KWT_VISIT_MAX_PER_SLOT", 1)
        self.max_participants_per_slot = _read_limit("KWT_VISIT_MAX_PARTICIPANTS_PER_SLOT", 40)
        self.search_days = _read_limit("KWT_VISIT_SEARCH_DAYS", 30)

    def lock_schedule(self, session: Session) -> None:
        if session.get_bind().dialect.name == "postgresql":
            session.execute(text("SELECT pg_advisory_xact_lock(1414553905)"))

    def recommend_pending(self, session: Session) -> None:
        approved = session.scalars(
            select(VisitSchedule).where(VisitSchedule.status == "approved")
        ).all()
        blocks = session.scalars(select(VisitBlock)).all()
        pending = session.scalars(
            select(VisitSchedule)
            .where(VisitSchedule.status == "pending")
            .order_by(VisitSchedule.created_at, VisitSchedule.id)
        ).all()

        usage = defaultdict(lambda: [0, 0])
        daily_usage = defaultdict(int)
        for visit in approved:
            if visit.assigned_date and visit.assigned_slot:
                usage[(visit.assigned_date, visit.assigned_slot)][0] += 1
                usage[(visit.assigned_date, visit.assigned_slot)][1] += visit.participant_count
                daily_usage[visit.assigned_date] += 1

        blocked_slots = {(block.blocked_date, block.blocked_slot) for block in blocks}
        blocked_days = {block.blocked_date for block in blocks if block.blocked_slot is None}
        today = date.today()

        for queue_order, visit in enumerate(pending, start=1):
            visit.queue_order = queue_order
            visit.recommended_date = None
            visit.recommended_slot = None
            visit.priority_score = 0
            visit.conflict_warning = False
            visit.recommendation_reason = ""

            if visit.participant_count > self.max_participants_per_slot:
                visit.conflict_warning = True
                visit.recommendation_reason = (
                    "Jumlah peserta melebihi kapasitas satu sesi; admin perlu membagi rombongan "
                    "atau menentukan pengaturan khusus."
                )
                continue

            first_day = max(visit.preferred_date, today)
            slots = (visit.preferred_slot,) + tuple(
                slot for slot in SLOTS if slot != visit.preferred_slot
            )
            selected = None
            for day_offset in range(self.search_days + 1):
                candidate_date = first_day + timedelta(days=day_offset)
                for candidate_slot in slots:
                    if candidate_date in blocked_days or (candidate_date, candidate_slot) in blocked_slots:
                        continue
                    slot_usage = usage[(candidate_date, candidate_slot)]
                    if slot_usage[0] >= self.max_per_slot:
                        continue
                    if slot_usage[1] + visit.participant_count > self.max_participants_per_slot:
                        continue
                    if daily_usage[candidate_date] >= self.max_per_day:
                        continue
                    selected = (candidate_date, candidate_slot, day_offset)
                    break
                if selected:
                    break

            if selected is None:
                visit.conflict_warning = True
                visit.recommendation_reason = (
                    f"Belum ada slot kosong dalam {self.search_days} hari ke depan; "
                    "admin perlu menentukan tanggal lain atau meninjau blokir."
                )
                continue

            candidate_date, candidate_slot, day_offset = selected
            visit.recommended_date = candidate_date
            visit.recommended_slot = candidate_slot
            visit.conflict_warning = (
                candidate_date != visit.preferred_date or candidate_slot != visit.preferred_slot
            )
            type_score = VISIT_TYPE_PRIORITY.get(visit.visit_type, 0)
            preferred_date_score = 40 if candidate_date == visit.preferred_date else max(0, 30 - day_offset)
            preferred_slot_score = 25 if candidate_slot == visit.preferred_slot else 0
            readiness_score = 20 if visit.participant_count <= self.max_participants_per_slot else 0
            visit.priority_score = preferred_date_score + preferred_slot_score + readiness_score + type_score
            if not visit.conflict_warning:
                visit.recommendation_reason = (
                    "Tanggal dan sesi pilihan tersedia; rekomendasi mengikuti antrean dan kapasitas."
                )
            else:
                visit.recommendation_reason = (
                    "Pilihan awal berbenturan dengan kapasitas atau blokir; sistem menyarankan "
                    f"{candidate_date.isoformat()} sesi {candidate_slot}."
                )

            usage[(candidate_date, candidate_slot)][0] += 1
            usage[(candidate_date, candidate_slot)][1] += visit.participant_count
            daily_usage[candidate_date] += 1

    def check_approval_slot(
        self,
        session: Session,
        candidate_date: date,
        candidate_slot: str,
        participant_count: int,
    ) -> str | None:
        if candidate_date < date.today():
            return "Tanggal kunjungan tidak boleh di masa lalu."
        if candidate_date in session.scalars(
            select(VisitBlock.blocked_date).where(
                VisitBlock.blocked_date == candidate_date,
                VisitBlock.blocked_slot.is_(None),
            )
        ).all():
            return "Tanggal tersebut diblokir untuk kegiatan internal KWT."
        slot_blocked = session.scalar(
            select(VisitBlock.id).where(
                VisitBlock.blocked_date == candidate_date,
                VisitBlock.blocked_slot == candidate_slot,
            )
        )
        if slot_blocked:
            return "Sesi tersebut diblokir untuk kegiatan internal KWT."

        approved = session.scalars(
            select(VisitSchedule).where(
                VisitSchedule.status == "approved",
                VisitSchedule.assigned_date == candidate_date,
            )
        ).all()
        if len(approved) >= self.max_per_day:
            return "Kapasitas kunjungan harian sudah penuh."
        same_slot = [visit for visit in approved if visit.assigned_slot == candidate_slot]
        if len(same_slot) >= self.max_per_slot:
            return "Sesi tersebut sudah memiliki kunjungan yang disetujui."
        used_participants = sum(visit.participant_count for visit in same_slot)
        if used_participants + participant_count > self.max_participants_per_slot:
            return "Jumlah peserta melebihi kapasitas sesi."
        if participant_count > self.max_participants_per_slot:
            return "Jumlah peserta melebihi kapasitas maksimal satu sesi."
        return None


visit_scheduler = VisitScheduler()