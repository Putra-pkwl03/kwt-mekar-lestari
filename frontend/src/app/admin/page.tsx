"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, CalendarDays, Camera, ClipboardList, Sprout, UsersRound } from "lucide-react";

import { AdminGate } from "@/components/admin-gate";
import { SiteHeader } from "@/components/site-header";
import { adminFetch, responseError } from "@/lib/api";

type Visit = { id: number; booking_code: string; visitor_name: string; visit_type: string; participant_count: number; preferred_date: string; recommended_date: string | null; recommended_slot: string | null; status: string; conflict_warning: boolean };

export default function AdminDashboardPage() {
  const [visits, setVisits] = useState<Visit[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    adminFetch("/api/v1/visits?status=pending")
      .then(async (response) => {
        if (!response.ok) throw new Error(await responseError(response));
        return response.json();
      })
      .then((body) => setVisits(body.visits || []))
      .catch((loadError) => setError(loadError instanceof Error ? loadError.message : "Gagal memuat data."));
  }, []);

  return <AdminGate><SiteHeader /><main className="admin-page page-width">
    <section className="admin-welcome"><div><span className="eyebrow"><Sprout size={15} /> Area pengurus</span><h1>Halo, Pengurus KWT</h1><p>Pantau pengajuan kunjungan dan aktivitas kebun Mekar Lestari.</p></div><Link className="button button-primary" href="/admin/kunjungan">Tinjau pengajuan <ArrowRight size={16} /></Link></section>
    <div className="admin-stat-grid"><article><span className="admin-stat-icon green"><CalendarDays size={21} /></span><span><strong>{visits.length}</strong><small>Pengajuan menunggu</small></span></article><article><span className="admin-stat-icon aqua"><UsersRound size={21} /></span><span><strong>1.200 m²</strong><small>Lahan hortikultura</small></span></article><article><span className="admin-stat-icon gold"><Sprout size={21} /></span><span><strong>Sabtu</strong><small>Piket kerja bersama</small></span></article></div>
    <div className="admin-shortcuts"><Link href="/admin/prediksi"><Camera size={19} /><span><strong>Prediksi CV</strong><small>Analisis foto tanaman</small></span><ArrowRight size={16} /></Link><Link href="/admin/riwayat"><ClipboardList size={19} /><span><strong>Riwayat analisis</strong><small>Hasil pemeriksaan tanaman</small></span><ArrowRight size={16} /></Link><Link href="/admin/kunjungan"><CalendarDays size={19} /><span><strong>Jadwal kunjungan</strong><small>Review, setujui, atau tunda</small></span><ArrowRight size={16} /></Link></div>
    <section className="surface-panel admin-queue"><div className="panel-heading"><div><span className="heading-icon aqua"><CalendarDays size={17} /></span><h2>Pengajuan terbaru</h2></div><Link className="section-link" href="/admin/kunjungan">Lihat semua <ArrowRight size={15} /></Link></div>
      {error ? <p className="form-error">{error}</p> : visits.length === 0 ? <p className="empty-state">Belum ada pengajuan yang menunggu keputusan.</p> : <div className="queue-list">{visits.slice(0, 5).map((visit) => <div className="queue-row" key={visit.id}><span className="queue-code">{visit.booking_code}</span><span className="queue-main"><strong>{visit.visitor_name}</strong><small>{visit.participant_count} peserta · {visit.preferred_date}</small></span><span className={`status-pill ${visit.conflict_warning ? "status-warn" : "status-pending"}`}>{visit.conflict_warning ? "Perlu tinjau" : "Menunggu"}</span></div>)}</div>}
    </section>
  </main></AdminGate>;
}