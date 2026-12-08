import hmac
import json
import os
import re
from datetime import date, datetime, timezone
from typing import Generator

from fastapi import APIRouter, Depends, Header, HTTPException, Query, Request
from sqlalchemy import select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.db_models import PlantAnalysis, SoilProfile, VisitBlock, VisitSchedule
from app.schemas.visits import VisitBlockCreate, VisitCreate, VisitDecision, SoilProfileUpdate, normalize_slot
from app.services.scheduler import SLOTS, VisitScheduler, visit_scheduler

router = APIRouter(prefix="/api/v1")


def get_db() -> Generator[Session, None, None]:
    if SessionLocal is None:
        raise HTTPException(status_code=503, detail="DATABASE_URL belum dikonfigurasi")
    session = SessionLocal()
    try:
        yield session
    finally:
        session.close()


def require_admin(x_admin_token: str | None = Header(default=None)) -> None:
    expected = os.getenv("ADMIN_API_TOKEN")
    if not expected:
        raise HTTPException(status_code=503, detail="ADMIN_API_TOKEN belum dikonfigurasi")
    if not x_admin_token or not hmac.compare_digest(x_admin_token, expected):
        raise HTTPException(status_code=401, detail="Token admin tidak valid")


def serialize_visit(visit: VisitSchedule) -> dict:
    return {
        "id": visit.id,
        "booking_code": visit.booking_code,
        "visitor_name": visit.visitor_name,
        "institution": visit.institution,
        "visit_type": visit.visit_type,
        "participant_count": visit.participant_count,
        "phone": visit.phone,
        "preferred_date": visit.preferred_date.isoformat(),
        "preferred_slot": visit.preferred_slot,
        "recommended_date": visit.recommended_date.isoformat() if visit.recommended_date else None,
        "recommended_slot": visit.recommended_slot,
        "assigned_date": visit.assigned_date.isoformat() if visit.assigned_date else None,
        "assigned_slot": visit.assigned_slot,
        "queue_order": visit.queue_order,
        "priority_score": visit.priority_score,
        "conflict_warning": visit.conflict_warning,
        "recommendation_reason": visit.recommendation_reason,
        "status": visit.status,
        "admin_note": visit.admin_note,
        "decided_via": visit.decided_via,
        "decided_at": visit.decided_at.isoformat() if visit.decided_at else None,
        "created_at": visit.created_at.isoformat() if visit.created_at else None,
    }


def _replan_and_commit(session: Session) -> None:
    visit_scheduler.recommend_pending(session)
    session.commit()


def _find_visit(session: Session, identifier: str) -> VisitSchedule:
    if identifier.isdigit():
        visit = session.get(VisitSchedule, int(identifier))
    else:
        visit = session.scalar(
            select(VisitSchedule).where(VisitSchedule.booking_code == identifier.upper())
        )
    if visit is None:
        raise HTTPException(status_code=404, detail="Pengajuan kunjungan tidak ditemukan")
    return visit


@router.get("/plant-analyses")
def list_plant_analyses(
    limit: int = Query(default=50, ge=1, le=200),
    _: None = Depends(require_admin),
    session: Session = Depends(get_db),
):
    analyses = session.scalars(
        select(PlantAnalysis).order_by(PlantAnalysis.created_at.desc()).limit(limit)
    ).all()
    return {
        "analyses": [
            {
                "id": analysis.id,
                "image_url": analysis.image_url,
                "detected_label": analysis.detected_label,
                "confidence": analysis.confidence,
                "weather_summary": analysis.weather_summary,
                "fertilizer_recommendation": analysis.fertilizer_recommendation,
                "notes": analysis.notes,
                "created_at": analysis.created_at.isoformat() if analysis.created_at else None,
            }
            for analysis in analyses
        ]
    }


@router.get("/soil-profile")
def get_soil_profile(
    _: None = Depends(require_admin),
    session: Session = Depends(get_db),
):
    profile = session.get(SoilProfile, 1)
    if profile is None:
        profile = SoilProfile(id=1)
        session.add(profile)
        session.commit()
        session.refresh(profile)
    return {
        "soil_moisture": profile.soil_moisture,
        "soil_condition": profile.soil_condition,
        "growth_stage": profile.growth_stage,
        "organic_preference": profile.organic_preference,
    }


@router.patch("/soil-profile")
def update_soil_profile(
    payload: SoilProfileUpdate,
    _: None = Depends(require_admin),
    session: Session = Depends(get_db),
):
    profile = session.get(SoilProfile, 1)
    if profile is None:
        profile = SoilProfile(id=1)
        session.add(profile)
    profile.soil_moisture = payload.soil_moisture.strip()
    profile.soil_condition = payload.soil_condition.strip()
    profile.growth_stage = payload.growth_stage.strip()
    profile.organic_preference = payload.organic_preference.strip()
    session.commit()
    session.refresh(profile)
    return {
        "soil_moisture": profile.soil_moisture,
        "soil_condition": profile.soil_condition,
        "growth_stage": profile.growth_stage,
        "organic_preference": profile.organic_preference,
    }


def decide_visit(
    session: Session,
    visit: VisitSchedule,
    decision: str,
    decided_via: str,
    new_date: date | None = None,
    new_slot: str | None = None,
    admin_note: str | None = None,
) -> dict:
    visit_scheduler.lock_schedule(session)
    session.refresh(visit)
    if visit.status not in {"pending", "postponed"}:
        raise HTTPException(status_code=409, detail="Pengajuan ini sudah diputuskan final")

    if decision == "approve":
        assigned_date = new_date or visit.recommended_date
        assigned_slot = new_slot or visit.recommended_slot
        if assigned_date is None or assigned_slot is None:
            raise HTTPException(status_code=409, detail="Belum ada slot; pilih tanggal dan sesi baru")
        conflict = visit_scheduler.check_approval_slot(
            session, assigned_date, assigned_slot, visit.participant_count
        )
        if conflict:
            raise HTTPException(status_code=409, detail=conflict)
        visit.status = "approved"
        visit.assigned_date = assigned_date
        visit.assigned_slot = assigned_slot
        visit.recommended_date = assigned_date
        visit.recommended_slot = assigned_slot
    elif decision == "postpone":
        visit.status = "postponed"
        visit.assigned_date = None
        visit.assigned_slot = None
        if new_date:
            visit.recommended_date = new_date
        if new_slot:
            visit.recommended_slot = new_slot
    else:
        visit.status = "rejected"
        visit.assigned_date = None
        visit.assigned_slot = None

    visit.admin_note = admin_note or visit.admin_note
    visit.decided_via = decided_via
    visit.decided_at = datetime.now(timezone.utc)
    session.flush()
    visit_scheduler.recommend_pending(session)
    session.commit()
    session.refresh(visit)
    return serialize_visit(visit)


@router.post("/visits", status_code=201)
def create_visit(payload: VisitCreate, session: Session = Depends(get_db)):
    visit_scheduler.lock_schedule(session)
    visit = VisitSchedule(
        visitor_name=payload.visitor_name.strip(),
        institution=payload.institution.strip() if payload.institution else None,
        visit_type=payload.visit_type,
        participant_count=payload.participant_count,
        phone=payload.phone.strip(),
        preferred_date=payload.preferred_date,
        preferred_slot=payload.preferred_slot,
        status="pending",
    )
    session.add(visit)
    session.flush()
    visit.booking_code = f"KWT-{visit.id:03d}"
    _replan_and_commit(session)
    session.refresh(visit)
    return serialize_visit(visit)


@router.get("/visits/availability")
def get_availability(
    days: int = Query(default=30, ge=1, le=60),
    session: Session = Depends(get_db),
):
    today = date.today()
    availability = []
    for day_offset in range(days):
        target_date = date.fromordinal(today.toordinal() + day_offset)
        day_slots = []
        for slot in SLOTS:
            conflict = visit_scheduler.check_approval_slot(session, target_date, slot, 1)
            day_slots.append({"slot": slot, "available": conflict is None, "reason": conflict})
        availability.append({"date": target_date.isoformat(), "slots": day_slots})
    return {"availability": availability}


@router.get("/visits")
def list_visits(
    status: str | None = Query(default=None),
    _: None = Depends(require_admin),
    session: Session = Depends(get_db),
):
    query = select(VisitSchedule)
    if status:
        if status not in {"pending", "approved", "postponed", "rejected"}:
            raise HTTPException(status_code=422, detail="Status tidak dikenal")
        query = query.where(VisitSchedule.status == status)
    visits = session.scalars(
        query.order_by(VisitSchedule.status, VisitSchedule.queue_order, VisitSchedule.created_at)
    ).all()
    return {"visits": [serialize_visit(visit) for visit in visits]}


@router.patch("/visits/{visit_id}/decision")
def update_visit_decision(
    visit_id: int,
    payload: VisitDecision,
    _: None = Depends(require_admin),
    session: Session = Depends(get_db),
):
    visit = session.get(VisitSchedule, visit_id)
    if visit is None:
        raise HTTPException(status_code=404, detail="Pengajuan kunjungan tidak ditemukan")
    return decide_visit(
        session,
        visit,
        payload.decision,
        "dashboard",
        payload.new_date,
        payload.new_slot,
        payload.admin_note,
    )


@router.get("/visit-blocks")
def list_visit_blocks(
    _: None = Depends(require_admin),
    session: Session = Depends(get_db),
):
    blocks = session.scalars(
        select(VisitBlock).order_by(VisitBlock.blocked_date, VisitBlock.blocked_slot)
    ).all()
    return {
        "blocks": [
            {
                "id": block.id,
                "blocked_date": block.blocked_date.isoformat(),
                "blocked_slot": block.blocked_slot,
                "note": block.note,
            }
            for block in blocks
        ]
    }


@router.post("/visit-blocks", status_code=201)
def create_visit_block(
    payload: VisitBlockCreate,
    _: None = Depends(require_admin),
    session: Session = Depends(get_db),
):
    visit_scheduler.lock_schedule(session)
    approved = session.scalars(
        select(VisitSchedule).where(
            VisitSchedule.status == "approved",
            VisitSchedule.assigned_date == payload.blocked_date,
        )
    ).all()
    if any(payload.blocked_slot is None or visit.assigned_slot == payload.blocked_slot for visit in approved):
        raise HTTPException(status_code=409, detail="Blokir berbenturan dengan kunjungan yang disetujui")
    duplicate = session.scalar(
        select(VisitBlock.id).where(
            VisitBlock.blocked_date == payload.blocked_date,
            VisitBlock.blocked_slot == payload.blocked_slot,
        )
    )
    if duplicate:
        raise HTTPException(status_code=409, detail="Blokir untuk tanggal dan sesi tersebut sudah ada")
    block = VisitBlock(
        blocked_date=payload.blocked_date,
        blocked_slot=payload.blocked_slot,
        note=payload.note.strip(),
    )
    session.add(block)
    session.flush()
    visit_scheduler.recommend_pending(session)
    session.commit()
    return {
        "id": block.id,
        "blocked_date": block.blocked_date.isoformat(),
        "blocked_slot": block.blocked_slot,
        "note": block.note,
    }


@router.delete("/visit-blocks/{block_id}", status_code=204)
def delete_visit_block(
    block_id: int,
    _: None = Depends(require_admin),
    session: Session = Depends(get_db),
):
    block = session.get(VisitBlock, block_id)
    if block is None:
        raise HTTPException(status_code=404, detail="Blokir jadwal tidak ditemukan")
    visit_scheduler.lock_schedule(session)
    session.refresh(block)
    session.delete(block)
    visit_scheduler.recommend_pending(session)
    session.commit()


@router.post("/webhooks/whatsapp")
async def whatsapp_webhook(
    request: Request,
    x_webhook_token: str | None = Header(default=None),
    session: Session = Depends(get_db),
):
    expected = os.getenv("WHATSAPP_WEBHOOK_TOKEN")
    if not expected:
        raise HTTPException(status_code=503, detail="WHATSAPP_WEBHOOK_TOKEN belum dikonfigurasi")
    if not x_webhook_token or not hmac.compare_digest(x_webhook_token, expected):
        raise HTTPException(status_code=401, detail="Token webhook tidak valid")

    try:
        payload = await request.json()
    except json.JSONDecodeError:
        payload = dict(await request.form())
    message = str(payload.get("message") or payload.get("text") or "").strip()
    match = re.fullmatch(r"(YA|SETUJUI|TUNDA|TOLAK|TIDAK)\s+(KWT-\d+|\d+)", message, re.IGNORECASE)
    if not match:
        raise HTTPException(
            status_code=400,
            detail="Gunakan perintah YA <kode>, TUNDA <kode>, atau TOLAK <kode>.",
        )

    command, identifier = match.groups()
    command = command.upper()
    decision = "approve" if command in {"YA", "SETUJUI"} else "postpone" if command == "TUNDA" else "reject"
    visit = _find_visit(session, identifier)
    result = decide_visit(session, visit, decision, "whatsapp")
    return {"ok": True, "reply": f"{result['booking_code']} sekarang berstatus {result['status']}.", "visit": result}