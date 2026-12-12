"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { CalendarDays, ChevronDown, CircleUserRound, ClipboardList, Leaf, LayoutDashboard, LogIn, Menu, Settings2, Sprout, X } from "lucide-react";

const adminItemGroups = [
  { label: "Ringkasan", items: [{ label: "Dashboard", href: "/admin", icon: LayoutDashboard }] },
  { label: "Tanaman", items: [{ label: "Prediksi CV", href: "/admin/prediksi", icon: Sprout }, { label: "Riwayat", href: "/admin/riwayat", icon: ClipboardList }] },
  { label: "Kunjungan", items: [{ label: "Kunjungan", href: "/admin/kunjungan", icon: CalendarDays }] },
  { label: "Sistem", items: [{ label: "Pengaturan", href: "/admin/pengaturan", icon: Settings2 }] },
];

function subscribeToAdminSession(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("kwt-auth-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("kwt-auth-change", callback);
  };
}

function getAdminSession() {
  return Boolean(sessionStorage.getItem("kwt_admin_token"));
}

function getServerAdminSession() {
  return false;
}

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const isAdmin = useSyncExternalStore(subscribeToAdminSession, getAdminSession, getServerAdminSession);
  const [mobileOpen, setMobileOpen] = useState(false);

  const publicItems = [
    { label: "Beranda", href: "/", icon: LayoutDashboard },
    { label: "Kegiatan", href: pathname === "/" ? "#kegiatan" : "/#kegiatan", icon: Leaf },
    { label: "Ekosistem", href: pathname === "/" ? "#ekosistem" : "/#ekosistem", icon: Sprout },
    { label: "Kunjungan", href: pathname === "/" ? "#kunjungan" : "/#kunjungan", icon: CalendarDays },
  ];

  function signOut() {
    sessionStorage.removeItem("kwt_admin_token");
    window.dispatchEvent(new Event("kwt-auth-change"));
    router.push("/");
  }

  return (
    <header className="topbar">
      <div className="topbar-inner page-width">
        <Link className="brand" href="/" aria-label="KWT Mekar Lestari, beranda">
          <span className="brand-mark"><Leaf size={25} strokeWidth={2.25} /><Sprout className="brand-sprout" size={12} /></span>
          <span className="brand-text"><strong>KWT Mekar Lestari</strong><small>Bersama Hijaukan Negeri</small></span>
        </Link>
        <nav className={`main-nav ${mobileOpen ? "nav-open" : ""}`} aria-label="Navigasi utama">
          {isAdmin ? adminItemGroups.map((group) => <div className="nav-group" key={group.label} aria-label={group.label}><span className="nav-group-label">{group.label}</span>{group.items.map(({ label, href, icon: Icon }) => {
            const active = pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
            return <Link className={`nav-link ${active ? "active" : ""}`} href={href} key={href} onClick={() => setMobileOpen(false)}><Icon size={18} strokeWidth={2.1} /><span>{label}</span></Link>;
          })}</div>) : publicItems.map(({ label, href, icon: Icon }) => {
            const active = href === "/" ? pathname === "/" : pathname === "/kunjungan" && label === "Kunjungan";
            return <Link className={`nav-link ${active ? "active" : ""}`} href={href} key={label} onClick={() => setMobileOpen(false)}><Icon size={18} strokeWidth={2.1} /><span>{label}</span></Link>;
          })}
          {!isAdmin && <Link className="mobile-login-link" href="/login"><LogIn size={17} /> Masuk pengurus</Link>}
        </nav>
        <div className="topbar-actions">
          {isAdmin ? <button type="button" className="account-button" onClick={signOut} title="Keluar dari dashboard"><span className="account-avatar"><CircleUserRound size={20} /></span><span>Pengurus</span><ChevronDown size={15} /></button> : <Link className="header-login" href="/login" aria-label="Masuk sebagai pengurus"><CircleUserRound size={19} /><span>Masuk</span></Link>}
          <button type="button" className="mobile-menu-button" aria-label={mobileOpen ? "Tutup menu" : "Buka menu"} onClick={() => setMobileOpen((open) => !open)}>{mobileOpen ? <X size={21} /> : <Menu size={21} />}</button>
        </div>
      </div>
    </header>
  );
}