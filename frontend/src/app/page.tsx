import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Camera,
  Clock3,
  FileClock,
  Leaf,
  MapPinned,
  Ruler,
  Sprout,
  UsersRound,
} from "lucide-react";

import { SiteHeader } from "@/components/site-header";

const quickLinks = [
  { title: "Prediksi penyakit tanaman", description: "Periksa kondisi daun dengan AI", href: "/admin/prediksi", icon: Camera, tone: "mint", label: "Area admin" },
  { title: "Rekomendasi pupuk", description: "Saran dari kebun sirkular KWT", href: "/admin/prediksi", icon: Sprout, tone: "yellow", label: "Area admin" },
  { title: "Pengajuan kunjungan", description: "Sekolah, kampus, instansi, dan umum", href: "/kunjungan", icon: CalendarDays, tone: "aqua", label: "Form publik" },
  { title: "Riwayat analisis", description: "Lihat hasil pemeriksaan sebelumnya", href: "/admin/riwayat", icon: FileClock, tone: "blue", label: "Area admin" },
];

const stats = [
  { value: "1.200", unit: "m²", label: "Lahan hortikultura", icon: Ruler, tone: "green" },
  { value: "20+", unit: "orang", label: "Anggota KWT", icon: UsersRound, tone: "aqua" },
  { value: "5", unit: "jenis", label: "Komoditas kebun", icon: Sprout, tone: "lime" },
  { value: "Sabtu", unit: "", label: "Piket kebun bersama", icon: CalendarDays, tone: "amber" },
];

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="dashboard-main page-width">
        <section className="welcome-hero">
          <div className="welcome-copy">
            <span className="eyebrow"><Leaf size={15} /> Kebun tumbuh bersama warga</span>
            <h1>Selamat datang di<br /><span>KWT Mekar Lestari</span></h1>
            <p>Kebun hortikultura, ternak, dan kolam lele yang saling menghidupi di Kwarasan, Nogotirto.</p>
            <div className="welcome-actions">
              <Link className="button button-primary" href="/kunjungan">Ajukan kunjungan <ArrowRight size={17} /></Link>
              <Link className="text-link" href="/login">Masuk sebagai pengurus <ArrowUpRight size={15} /></Link>
            </div>
          </div>
          <div className="hero-image-wrap">
            <Image src="/garden-hero.jpg" alt="Kebun sayur dengan bedengan tanaman dan tomat" fill priority sizes="(max-width: 760px) 100vw, 58vw" className="hero-image" />
            <div className="hero-image-shade" />
            <div className="garden-sign"><span className="sign-emblem"><Sprout size={24} /></span><span><strong>Kebun KWT</strong><small>Belajar · Bertumbuh · Berbagi</small></span></div>
            <div className="hero-photo-caption"><MapPinned size={14} /> Kwarasan, Nogotirto, Sleman</div>
          </div>
          <div className="leaf-wash leaf-wash-one" />
          <div className="leaf-wash leaf-wash-two" />
        </section>

        <section className="stats-grid" aria-label="Sekilas KWT Mekar Lestari">
          {stats.map(({ value, unit, label, icon: Icon, tone }) => (
            <article className="stat-item" key={label}>
              <span className={`stat-icon ${tone}`}><Icon size={22} strokeWidth={2.2} /></span>
              <span className="stat-copy"><strong>{value}<small>{unit}</small></strong><span>{label}</span></span>
            </article>
          ))}
        </section>

        <section className="quick-section">
          <div className="section-heading">
            <div><span className="section-kicker">Pilih kebutuhan</span><h2>Akses cepat</h2></div>
            <Link className="section-link" href="/kunjungan">Tentang KWT <ArrowRight size={15} /></Link>
          </div>
          <div className="quick-grid">
            {quickLinks.map(({ title, description, href, icon: Icon, tone, label }) => (
              <Link className={`quick-card ${tone}`} href={href} key={title}>
                <span className="quick-icon"><Icon size={24} strokeWidth={2.1} /></span>
                <span className="quick-copy"><small>{label}</small><strong>{title}</strong><span>{description}</span></span>
                <span className="quick-arrow"><ArrowUpRight size={17} /></span>
              </Link>
            ))}
          </div>
        </section>

        <section className="lower-grid">
          <article className="activity-panel surface-panel">
            <div className="panel-heading"><div><span className="heading-icon green"><Leaf size={17} /></span><h2>Kegiatan KWT</h2></div><span className="live-label"><i /> Aktif bersama warga</span></div>
            <div className="activity-list">
              <div className="activity-row"><span className="activity-mark mark-leaf"><Sprout size={17} /></span><span><strong>Hortikultura tumpang sari</strong><small>Cabai, tomat, terong, pepaya, dan belimbing wuluh</small></span><span className="activity-tag tag-green">Kebun</span></div>
              <div className="activity-row"><span className="activity-mark mark-water"><Leaf size={17} /></span><span><strong>Pupuk organik sirkular</strong><small>Kompos ternak dan air kolam lele terkelola</small></span><span className="activity-tag tag-aqua">Organik</span></div>
              <div className="activity-row"><span className="activity-mark mark-sun"><CalendarDays size={17} /></span><span><strong>Piket kerja bakti</strong><small>Perawatan kebun rutin setiap hari Sabtu</small></span><span className="activity-tag tag-gold">Rutin</span></div>
            </div>
          </article>

          <article className="visit-panel surface-panel">
            <div className="panel-heading"><div><span className="heading-icon aqua"><CalendarDays size={17} /></span><h2>Kunjungan terbuka</h2></div><Clock3 size={17} className="muted-icon" /></div>
            <div className="visit-panel-body">
              <div className="visit-date-stamp"><strong>01</strong><span>Form</span></div>
              <div className="visit-intro"><strong>Rencanakan kunjungan edukasi</strong><span>Ajukan tanggal dan sesi yang diinginkan. Pengurus akan memberi keputusan.</span></div>
            </div>
            <Link className="button button-secondary full-button" href="/kunjungan">Isi formulir kunjungan <ArrowRight size={16} /></Link>
            <span className="visit-footnote">Pengajuan umum · sekolah · kampus · instansi</span>
          </article>

          <article className="closing-banner">
            <Image src="/garden-hero.jpg" alt="Tanaman sayur di kebun KWT" fill sizes="(max-width: 900px) 100vw, 30vw" className="closing-image" />
            <div className="closing-overlay" />
            <div className="closing-content"><span className="closing-label"><Leaf size={14} /> KWT Mekar Lestari</span><h2>Pertanian sehat,<br />masa depan hebat.</h2><p>Bersama merawat kebun dan berbagi pengetahuan.</p><Link href="/kunjungan" className="closing-button">Kenali kegiatan kami <ArrowRight size={14} /></Link></div>
          </article>
        </section>
        <footer className="site-footer"><span>© KWT Mekar Lestari · Kwarasan, Nogotirto</span><span>Dirawat bersama, tumbuh bersama <Leaf size={13} /></span></footer>
      </main>
    </>
  );
}
