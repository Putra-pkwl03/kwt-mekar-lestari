import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Droplets,
  Egg,
  Leaf,
  MapPinned,
  Ruler,
  Sprout,
  UsersRound,
} from "lucide-react";

import { SiteHeader } from "@/components/site-header";
import { VisitRequestForm } from "@/components/visit-request-form";

const stats = [
  { value: "1.200", unit: "m²", label: "Luas lahan produktif", icon: Ruler, tone: "green" },
  { value: "2018", unit: "", label: "Mulai tumbuh bersama", icon: CalendarDays, tone: "aqua" },
  { value: "4", unit: "zona", label: "Ekosistem terpadu", icon: Sprout, tone: "lime" },
  { value: "Terbuka", unit: "", label: "Untuk belajar bersama", icon: UsersRound, tone: "amber" },
];

const activities = [
  { number: "01", label: "Pemberdayaan", title: "Dari gerakan warga menjadi ruang belajar bersama", description: "KWT Mekar Lestari tumbuh dari semangat ibu-ibu PKK untuk mengelola pangan, berbagi keterampilan, dan menjaga lingkungan di Kwarasan.", icon: UsersRound },
  { number: "02", label: "Kebun produktif", title: "Menanam pangan sehat dari kebun sendiri", description: "Anggota merawat beragam tanaman hortikultura melalui kerja bersama dan praktik bertani yang dekat dengan keseharian warga.", icon: Sprout },
  { number: "03", label: "Edukasi", title: "Berbagi pengalaman dari benih hingga panen", description: "Kunjungan edukasi mengajak sekolah, komunitas, dan keluarga mengenal proses budidaya serta hubungan antara pangan dan alam.", icon: BookOpen },
];

const ecosystemZones = [
  { title: "Kebun hortikultura", description: "Ruang menanam dan mengenal aneka sayuran serta tanaman pangan.", icon: Sprout, tone: "green" },
  { title: "Zona ternak", description: "Aktivitas beternak yang menjadi bagian dari kehidupan kebun sehari-hari.", icon: Egg, tone: "gold" },
  { title: "Pupuk organik", description: "Sisa organik dimanfaatkan kembali untuk mendukung kesuburan tanah.", icon: Leaf, tone: "aqua" },
  { title: "Budidaya lele", description: "Kolam menjadi bagian dari sistem pangan yang saling terhubung.", icon: Droplets, tone: "blue" },
];

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="landing-main page-width">
        <section className="welcome-hero">
          <div className="welcome-copy">
            <span className="eyebrow"><Leaf size={15} /> Kebun belajar KWT Mekar Lestari</span>
            <h1>Belajar bertani, beternak, dan menjaga alam dalam <span>harmoni ekosistem sirkular.</span></h1>
            <p>Ruang tumbuh bersama warga di Kwarasan, Nogotirto, untuk merawat pangan, berbagi pengetahuan, dan menghidupkan kembali sumber daya alam.</p>
            <div className="welcome-actions">
              <Link className="button button-primary" href="#kunjungan">Jadwalkan kunjungan <ArrowRight size={17} /></Link>
              <Link className="text-link" href="#ekosistem">Jelajahi ekosistem <ArrowUpRight size={15} /></Link>
            </div>
          </div>
          <div className="hero-image-wrap">
            <Image src="/garden-hero.jpg" alt="Kegiatan merawat tanaman sayur di kebun" fill priority sizes="(max-width: 760px) 100vw, 58vw" className="hero-image" />
            <div className="hero-image-shade" />
            <div className="garden-sign"><span className="sign-emblem"><Sprout size={24} /></span><span><strong>KWT Mekar Lestari</strong><small>Belajar · Bertumbuh · Berbagi</small></span></div>
            <div className="hero-photo-caption"><MapPinned size={14} /> Kwarasan, Nogotirto, Sleman</div>
          </div>
          <div className="leaf-wash leaf-wash-one" />
          <div className="leaf-wash leaf-wash-two" />
        </section>

        <section className="stats-grid landing-facts" aria-label="Sekilas KWT Mekar Lestari">
          {stats.map(({ value, unit, label, icon: Icon, tone }) => (
            <article className="stat-item" key={label}>
              <span className={`stat-icon ${tone}`}><Icon size={22} strokeWidth={2.2} /></span>
              <span className="stat-copy"><strong>{value}<small>{unit}</small></strong><span>{label}</span></span>
            </article>
          ))}
        </section>

        <section className="story-section" id="kegiatan">
          <div className="landing-section-heading">
            <span className="section-kicker">Kisah KWT Mekar Lestari</span>
            <h2>Dari gerakan warga menjadi lumbung pangan dan edukasi</h2>
            <p>Berawal dari kebersamaan, kini kebun menjadi tempat merawat pangan sekaligus berbagi ilmu lintas generasi.</p>
          </div>
          <div className="story-grid">
            {activities.map(({ number, label, title, description, icon: Icon }) => (
              <article className="story-item" key={number}>
                <div className="story-item-top"><span className="story-icon"><Icon size={20} /></span><span>{number}</span></div>
                <span className="story-label">{label}</span>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="ecosystem-section" id="ekosistem">
          <div className="landing-section-heading ecosystem-heading">
            <span className="section-kicker">Integrated farming concept</span>
            <h2>Alam yang saling menghidupi</h2>
            <p>Empat zona kegiatan yang mempertemukan kebun, ternak, pengolahan organik, dan budidaya perairan.</p>
          </div>
          <div className="ecosystem-grid">
            {ecosystemZones.map(({ title, description, icon: Icon, tone }, index) => (
              <article className={`ecosystem-card ecosystem-${tone}`} key={title}>
                <span className="ecosystem-index">Zona 0{index + 1}</span>
                <span className="ecosystem-icon"><Icon size={22} /></span>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="landing-visit-section" id="kunjungan">
          <div className="landing-section-heading visit-heading">
            <span className="section-kicker">Pengalaman di kebun</span>
            <h2>Jadwal dan reservasi kunjungan edukasi</h2>
            <p>Rencanakan kunjungan bersama sekolah, komunitas, instansi, atau keluarga.</p>
          </div>
          <VisitRequestForm />
        </section>

        <footer className="site-footer"><span>© KWT Mekar Lestari · Kwarasan, Nogotirto</span><span>Dirawat bersama, tumbuh bersama <Leaf size={13} /></span></footer>
      </main>
    </>
  );
}
