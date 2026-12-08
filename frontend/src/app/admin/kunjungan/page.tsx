"use client";

import { FormEvent, useEffect, useState } from "react";
import { CalendarDays, Check, Clock3, Plus, RefreshCw, ShieldAlert, X } from "lucide-react";

import { AdminGate } from "@/components/admin-gate";
import { SiteHeader } from "@/components/site-header";
import { adminFetch, responseError } from "@/lib/api";

type Visit = {
  id: number;
  booking_code: string;
  visitor_name: string;
  institution: string | null;
  visit_type: string;
  participant_count: number;
  phone: string;
  preferred_date: string;
  preferred_slot: string;
  recommended_date: string | null;
  recommended_slot: string | null;
  queue_order: number | null;
  priority_score: number | null;
  conflict_warning: boolean;
  recommendation_reason: string;
  status: string;
};

type VisitBlock = { id: number; blocked_date: string; blocked_slot: string | null; note: string };

async function fetchVisits() {
  const response = await adminFetch("/api/v1/visits");
  if (!response.ok) throw new Error(await responseError(response));
  return (await response.json()).visits as Visit[];
}

async function fetchBlocks() {
  const response = await adminFetch("/api/v1/visit-blocks");
  if (!response.ok) throw new Error(await responseError(response));
  return (await response.json()).blocks as VisitBlock[];
}

export default function AdminVisitsPage() {
  const [visits, setVisits] = useState<Visit[]>([]);
  const [blocks, setBlocks] = useState<VisitBlock[]>([]);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [isBlocking, setIsBlocking] = useState(false);

  async function refresh() {
    const [nextVisits, nextBlocks] = await Promise.all([fetchVisits(), fetchBlocks()]);
    setVisits(nextVisits);
    setBlocks(nextBlocks);
  }

  useEffect(() => {
    let active = true;
    Promise.all([fetchVisits(), fetchBlocks()])
      .then(([nextVisits, nextBlocks]) => {
        if (active) {
          setVisits(nextVisits);
          setBlocks(nextBlocks);
        }
      })
      .catch((loadError) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "Gagal memuat kunjungan.");
      });
    return () => { active = false; };
  }, []);

  async function decide(visit: Visit, decision: "approve" | "postpone" | "reject") {
    if (decision === "reject" && !window.confirm(`Tolak pengajuan ${visit.booking_code}?`)) return;
    setError("");
    setBusyId(visit.id);
    try {
      const response = await adminFetch(`/api/v1/visits/${visit.id}/decision`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision }),
      });
      if (!response.ok) throw new Error(await responseError(response));
      await refresh();
    } catch (decisionError) {
      setError(decisionError instanceof Error ? decisionError.message : "Keputusan belum tersimpan.");
    } finally {
      setBusyId(null);
    }
  }

  async function createBlock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsBlocking(true);
    const data = new FormData(event.currentTarget);
    const payload = {
      blocked_date: String(data.get("blocked_date")),
      blocked_slot: data.get("blocked_slot") || null,
      note: String(data.get("note")),
    };
    try {
      const response = await adminFetch("/api/v1/visit-blocks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error(await responseError(response));
      event.currentTarget.reset();
      await refresh();
    } catch (blockError) {
      setError(blockError instanceof Error ? blockError.message : "Blokir belum tersimpan.");
    } finally {
      setIsBlocking(false);
    }
  }

  async function removeBlock(block: VisitBlock) {
    const response = await adminFetch(`/api/v1/visit-blocks/${block.id}`, { method: "DELETE" });
    if (!response.ok) {
      setError(await responseError(response));
      return;
    }
    await refresh();
  }

  return <AdminGate><SiteHeader /><main className="admin-page page-width">
    <div className="page-title-row"><div><span className="section-kicker">Review dan plotting</span><h1>Jadwal kunjungan</h1><p>Saran slot membantu pengurus; keputusan akhir tetap di tangan Anda.</p></div><button className="icon-button" type="button" title="Muat ulang" onClick={() => refresh().catch((loadError) => setError(String(loadError)))}><RefreshCw size={17} /></button></div>
    {error && <p className="form-error page-error" role="alert">{error}</p>}
    <section className="visits-board">
      <div className="visits-column surface-panel"><div className="panel-heading"><div><span className="heading-icon aqua"><Clock3 size={17} /></span><h2>Antrean pengajuan</h2></div><span className="count-badge">{visits.filter((visit) => visit.status === "pending").length} menunggu</span></div>
        {visits.length === 0 ? <p className="empty-state">Belum ada pengajuan kunjungan.</p> : <div className="review-list">{visits.map((visit) => <article className="review-card" key={visit.id}>
          <div className="review-card-top"><span className="booking-code">{visit.booking_code}</span><span className={`status-pill status-${visit.status}`}>{visit.status === "approved" ? "Disetujui" : visit.status === "rejected" ? "Ditolak" : visit.status === "postponed" ? "Ditunda" : "Menunggu"}</span></div>
          <div className="review-visitor"><strong>{visit.visitor_name}</strong><span>{visit.institution || "Kunjungan umum"} · {visit.participant_count} peserta</span><small>{visit.phone} · {visit.visit_type}</small></div>
          <div className={`recommendation-strip ${visit.conflict_warning ? "has-conflict" : ""}`}><span>{visit.conflict_warning ? <ShieldAlert size={15} /> : <CalendarDays size={15} />}</span><div><strong>{visit.recommended_date ? `${visit.recommended_date} · ${visit.recommended_slot === "morning" ? "Pagi" : "Siang"}` : "Belum ada slot rekomendasi"}</strong><small>{visit.recommendation_reason}</small></div><span className="priority-label">#{visit.queue_order ?? "–"}</span></div>
          {(visit.status === "pending" || visit.status === "postponed") && <div className="review-actions"><button className="decision-button approve" type="button" disabled={busyId === visit.id || !visit.recommended_slot} onClick={() => decide(visit, "approve")}><Check size={15} /> Setujui</button><button className="decision-button postpone" type="button" disabled={busyId === visit.id} onClick={() => decide(visit, "postpone")}><Clock3 size={15} /> Tunda</button><button className="decision-button reject" type="button" disabled={busyId === visit.id} onClick={() => decide(visit, "reject")}><X size={15} /> Tolak</button></div>}
        </article>)}</div>}
      </div>
      <aside className="block-panel surface-panel"><div className="panel-heading"><div><span className="heading-icon green"><CalendarDays size={17} /></span><h2>Blokir kegiatan internal</h2></div></div><p className="panel-description">Tandai sesi atau tanggal untuk piket, libur, dan kegiatan KWT. Antrean pending akan diplot ulang.</p>
        <form className="block-form" onSubmit={createBlock}><label>Tanggal<input name="blocked_date" type="date" required /></label><label>Sesi<select name="blocked_slot" defaultValue=""><option value="">Sehari penuh</option><option value="morning">Pagi</option><option value="afternoon">Siang</option></select></label><label>Catatan<input name="note" placeholder="Contoh: piket kerja bakti" minLength={2} maxLength={240} required /></label><button className="button button-primary submit-button" type="submit" disabled={isBlocking}><Plus size={16} /> {isBlocking ? "Menyimpan…" : "Tambah blokir"}</button></form>
        <div className="block-list-title">Hari / sesi diblokir <span>{blocks.length}</span></div>{blocks.length === 0 ? <p className="empty-state small-empty">Belum ada jadwal yang diblokir.</p> : <div className="block-list">{blocks.map((block) => <div className="block-row" key={block.id}><span className="block-date"><strong>{block.blocked_date}</strong><small>{block.blocked_slot === "morning" ? "Pagi" : block.blocked_slot === "afternoon" ? "Siang" : "Sehari penuh"}</small></span><span className="block-note">{block.note}</span><button className="icon-button small-icon" type="button" aria-label={`Hapus blokir ${block.blocked_date}`} onClick={() => removeBlock(block)}><X size={15} /></button></div>)}</div>}
      </aside>
    </section>
  </main></AdminGate>;
}