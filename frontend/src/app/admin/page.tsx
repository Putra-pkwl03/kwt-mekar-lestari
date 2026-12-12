"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Activity, ArrowRight, ArrowUpRight, CalendarDays, ChartNoAxesColumnIncreasing, CheckCircle2, FileClock, Leaf, Sprout, UsersRound } from "lucide-react";

import { AdminGate } from "@/components/admin-gate";
import { SiteHeader } from "@/components/site-header";
import { adminFetch, responseError } from "@/lib/api";

type Visit = { id: number; booking_code: string; visitor_name: string; participant_count: number; preferred_date: string; status: string; conflict_warning: boolean; created_at: string | null };
type Month = { key: string; label: string };

const quickLinks = [
  { title: "Prediksi Penyakit Tanaman", description: "Analisis daun dengan AI", href: "/admin/prediksi", icon: Sprout, tone: "mint" },
  { title: "Rekomendasi Pupuk", description: "Saran pemupukan tanaman", href: "/admin/prediksi", icon: Leaf, tone: "gold" },
  { title: "Pengajuan Kunjungan", description: "Daftar kunjungan ke KWT", href: "/admin/kunjungan", icon: CalendarDays, tone: "aqua" },
  { title: "Riwayat Analisis", description: "Lihat hasil sebelumnya", href: "/admin/riwayat", icon: FileClock, tone: "blue" },
];

export default function AdminDashboardPage() {
  const [visits, setVisits] = useState<Visit[]>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [months, setMonths] = useState<Month[]>([]);
  const [todayKey, setTodayKey] = useState("");

  useEffect(() => {
    adminFetch("/api/v1/visits")
      .then(async (response) => {
        if (!response.ok) throw new Error(await responseError(response));
        return response.json();
      })
      .then((body) => {
        const now = new Date();
        setTodayKey(new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10));
        setMonths(Array.from({ length: 6 }, (_, index) => {
          const date = new Date();
          date.setDate(1);
          date.setMonth(date.getMonth() - (5 - index));
          return {
            key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`,
            label: new Intl.DateTimeFormat("id-ID", { month: "short" }).format(date),
          };
        }));
        setVisits(body.visits || []);
      })
      .catch((loadError) => setError(loadError instanceof Error ? loadError.message : "Gagal memuat data."))
      .finally(() => setIsLoading(false));
  }, []);

  const monthlyVisits = months.map((month) => ({
    ...month,
    count: visits.filter((visit) => visit.created_at?.slice(0, 7) === month.key).length,
  }));
  const maxMonthlyVisits = Math.max(1, ...monthlyVisits.map((month) => month.count));
  const pendingCount = visits.filter((visit) => visit.status === "pending").length;
  const approvedCount = visits.filter((visit) => visit.status === "approved").length;
  const participantCount = visits.reduce((total, visit) => total + visit.participant_count, 0);
  const recentVisits = [...visits]
    .sort((first, second) => new Date(second.created_at || 0).getTime() - new Date(first.created_at || 0).getTime())
    .slice(0, 3);
  const upcomingVisits = visits
    .filter((visit) => visit.status === "approved" && visit.preferred_date >= todayKey)
    .sort((first, second) => first.preferred_date.localeCompare(second.preferred_date))
    .slice(0, 3);

  return <AdminGate><SiteHeader /><main className="admin-page page-width">
    <section className="admin-welcome">
      <div className="admin-welcome-copy"><span className="eyebrow"><Sprout size={15} /> Area pengurus</span><h1>Halo, Pengurus KWT</h1><p>Pantau pengajuan kunjungan dan aktivitas kebun Mekar Lestari.</p><Link className="button button-primary" href="/admin/kunjungan">Lihat detail <ArrowRight size={16} /></Link></div>
      <div className="admin-welcome-image"><Image src="/kwt-dashboard-hero.png" alt="Kebun KWT Mekar Lestari dengan papan nama" fill priority sizes="(max-width: 760px) 100vw, 55vw" className="admin-welcome-photo" /></div>
    </section>
    <section className="admin-dashboard-stats">
      <article className="admin-overview-stat"><span className="admin-stat-icon aqua"><CalendarDays size={20} /></span><span><small>Total pengajuan</small><strong>{isLoading ? "…" : visits.length}</strong></span></article>
      <article className="admin-overview-stat"><span className="admin-stat-icon gold"><Activity size={20} /></span><span><small>Menunggu keputusan</small><strong>{isLoading ? "…" : pendingCount}</strong></span></article>
      <article className="admin-overview-stat"><span className="admin-stat-icon green"><UsersRound size={20} /></span><span><small>Kunjungan disetujui</small><strong>{isLoading ? "…" : approvedCount}</strong></span></article>
      <article className="admin-overview-stat"><span className="admin-stat-icon leaf"><Sprout size={20} /></span><span><small>Total peserta terdaftar</small><strong>{isLoading ? "…" : participantCount}</strong></span></article>
    </section>
    <section className="admin-workspace-grid">
      <article className="surface-panel admin-chart-panel">
        <div className="panel-heading"><div><span className="heading-icon green"><ChartNoAxesColumnIncreasing size={17} /></span><h2>Tren pengajuan</h2></div><span className="chart-period">6 bulan terakhir</span></div>
        <div className="admin-chart-wrap">
          <svg className="admin-chart" viewBox="0 0 560 210" role="img" aria-label="Jumlah pengajuan kunjungan per bulan selama enam bulan terakhir">
            {[52, 106, 160].map((y) => <line key={y} x1="30" x2="540" y1={y} y2={y} />)}
            {monthlyVisits.map((month, index) => {
              const barHeight = month.count ? Math.max(7, (month.count / maxMonthlyVisits) * 104) : 4;
              const x = 56 + index * 82;
              const y = 160 - barHeight;
              return <g key={month.key}><rect className={month.count ? "chart-bar" : "chart-bar chart-bar-empty"} x={x} y={y} width="34" height={barHeight} rx="7" /><text className="chart-count" x={x + 17} y={y - 8}>{month.count}</text><text className="chart-label" x={x + 17} y="188">{month.label}</text></g>;
            })}
          </svg>
          {!isLoading && visits.length === 0 && <span className="chart-empty-note">Belum ada data pengajuan</span>}
        </div>
      </article>
      <section className="admin-quick-section surface-panel">
        <div className="admin-section-heading"><div><span className="section-kicker">Akses fitur</span><h2>Menu Cepat</h2></div><Link href="/admin/pengaturan" className="section-link">Semua pengaturan <ArrowRight size={14} /></Link></div>
        <div className="admin-quick-grid">
          {quickLinks.map(({ title, description, href, icon: Icon, tone }) => <Link className={`admin-quick-card ${tone}`} href={href} key={title}><span className="admin-quick-icon"><Icon size={28} strokeWidth={2.2} /></span><span className="admin-quick-copy"><strong>{title}</strong><small>{description}</small></span><span className="admin-quick-arrow"><ArrowUpRight size={17} /></span></Link>)}
        </div>
      </section>
    </section>
    <section className="admin-lower-grid">
      <article className="surface-panel admin-activity-panel">
        <div className="panel-heading"><div><span className="heading-icon green"><Activity size={17} /></span><h2>Aktivitas Terbaru</h2></div><Link href="/admin/kunjungan" className="section-link">Lihat semua <ArrowRight size={14} /></Link></div>
        {error ? <p className="form-error">{error}</p> : recentVisits.length === 0 ? <p className="empty-state">{isLoading ? "Memuat aktivitas…" : "Belum ada aktivitas kunjungan."}</p> : <div className="activity-list">{recentVisits.map((visit) => {
          const statusLabel = visit.status === "approved" ? "Disetujui" : visit.status === "rejected" ? "Ditolak" : visit.status === "postponed" ? "Dijadwalkan ulang" : "Menunggu";
          const statusClass = visit.status === "approved" ? "status-approved" : visit.status === "rejected" ? "status-rejected" : visit.status === "postponed" ? "status-postponed" : "status-pending";
          return <div className="activity-row" key={visit.id}><span className="activity-mark mark-leaf"><Sprout size={16} /></span><span className="activity-main"><strong>{visit.visitor_name}</strong><small>{visit.participant_count} peserta · {visit.preferred_date}</small></span><span className={`status-pill ${statusClass}`}>{statusLabel}</span></div>;
        })}</div>}
      </article>
      <article className="surface-panel admin-schedule-panel">
        <div className="panel-heading"><div><span className="heading-icon aqua"><CalendarDays size={17} /></span><h2>Jadwal Kunjungan Mendatang</h2></div><Link href="/admin/kunjungan" className="section-link">Lihat semua <ArrowRight size={14} /></Link></div>
        {error ? <p className="form-error">{error}</p> : upcomingVisits.length === 0 ? <p className="empty-state">{isLoading ? "Memuat jadwal…" : "Belum ada kunjungan terkonfirmasi."}</p> : <div className="upcoming-list">{upcomingVisits.map((visit) => {
          const visitDate = new Date(`${visit.preferred_date}T12:00:00`);
          return <div className="upcoming-row" key={visit.id}><span className="upcoming-date"><strong>{new Intl.DateTimeFormat("id-ID", { day: "2-digit" }).format(visitDate)}</strong><small>{new Intl.DateTimeFormat("id-ID", { month: "short" }).format(visitDate)}</small></span><span className="upcoming-info"><strong>{visit.visitor_name}</strong><small>{visit.participant_count} peserta · Kunjungan edukasi</small></span><CheckCircle2 className="upcoming-check" size={17} /></div>;
        })}</div>}
      </article>
      <article className="admin-feature-card"><Image src="/garden-hero.jpg" alt="Tanaman tumbuh di kebun KWT" fill sizes="(max-width: 760px) 100vw, 25vw" className="admin-feature-image" /><div className="admin-feature-overlay" /><div className="admin-feature-copy"><span><Leaf size={14} /> KWT Mekar Lestari</span><h2>Pertanian sehat,<br />masa depan hebat.</h2><p>Bersama merawat kebun dan berbagi pengetahuan.</p><Link href="/#ekosistem" className="admin-feature-link">Tentang KWT <ArrowRight size={14} /></Link></div></article>
    </section>
  </main></AdminGate>;
}