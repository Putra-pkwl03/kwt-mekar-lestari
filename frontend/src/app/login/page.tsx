"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, KeyRound, Leaf, LockKeyhole } from "lucide-react";
import { FormEvent, useState } from "react";

import { SiteHeader } from "@/components/site-header";
import { API_BASE_URL, ADMIN_SESSION_KEY } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [token, setToken] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submitLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/visits?status=pending`, {
        headers: { "X-Admin-Token": token },
        cache: "no-store",
      });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.detail || "Token tidak dapat diverifikasi.");
      }
      sessionStorage.setItem(ADMIN_SESSION_KEY, token);
      window.dispatchEvent(new Event("kwt-auth-change"));
      const next = new URLSearchParams(window.location.search).get("next");
      router.replace(next?.startsWith("/admin") ? next : "/admin");
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : "Tidak dapat terhubung ke server.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <SiteHeader />
      <main className="login-page page-width">
        <section className="login-photo">
          <div className="login-photo-overlay" />
          <span className="login-photo-brand"><Leaf size={17} /> KWT Mekar Lestari</span>
          <div className="login-photo-copy"><span>Ruang pengurus</span><h1>Rawat kebun,<br />kelola bersama.</h1><p>Akses alat analisis tanaman dan pengelolaan kunjungan KWT.</p></div>
          <span className="login-photo-credit">Foto: Priscilla Du Preez / Unsplash</span>
        </section>
        <section className="login-form-area">
          <Link className="back-link" href="/"><ArrowLeft size={16} /> Kembali ke beranda</Link>
          <div className="login-card">
            <span className="login-icon"><LockKeyhole size={21} /></span>
            <span className="section-kicker">Akses terbatas</span>
            <h2>Masuk pengurus</h2>
            <p>Gunakan token admin yang disiapkan untuk sistem KWT Mekar Lestari.</p>
            <form className="form-stack" onSubmit={submitLogin}>
              <label htmlFor="admin-token">Token pengurus</label>
              <div className="input-with-icon"><KeyRound size={17} /><input id="admin-token" type="password" autoComplete="current-password" value={token} onChange={(event) => setToken(event.target.value)} placeholder="Masukkan token admin" required /></div>
              {error && <p className="form-error" role="alert">{error}</p>}
              <button className="button button-primary submit-button" type="submit" disabled={isSubmitting}>{isSubmitting ? "Memeriksa token…" : "Masuk dashboard"}<ArrowRight size={17} /></button>
            </form>
            <div className="login-note"><Leaf size={15} /><span>Form pengajuan kunjungan tetap tersedia untuk umum tanpa login.</span></div>
          </div>
          <span className="login-footer">KWT Mekar Lestari · Nogotirto, Sleman</span>
        </section>
      </main>
    </>
  );
}