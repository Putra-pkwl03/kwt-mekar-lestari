"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, CalendarDays, CheckCircle2, Clock3, Leaf, MapPinned } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";

import { SiteHeader } from "@/components/site-header";
import { API_BASE_URL } from "@/lib/api";

type VisitResult = {
  booking_code: string;
  status: string;
  recommended_date: string | null;
  recommended_slot: string | null;
  recommendation_reason: string;
  conflict_warning: boolean;
};

type SlotAvailability = { date: string; slots: { slot: string; available: boolean }[] };

export default function VisitRequestPage() {
  const [result, setResult] = useState<VisitResult | null>(null);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [availability, setAvailability] = useState<SlotAvailability[]>([]);
  const [availabilityMessage, setAvailabilityMessage] = useState("Memuat sesi tersedia…");

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE_URL}/api/v1/visits/availability?days=14`, { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Jadwal belum dapat dimuat.");
        return response.json();
      })
      .then((body) => {
        if (active) {
          setAvailability(body.availability || []);
          setAvailabilityMessage("");
        }
      })
      .catch(() => {
        if (active) setAvailabilityMessage("Pilih tanggal yang diinginkan; pengurus akan memeriksa slotnya.");
      });
    return () => { active = false; };
  }, []);

  async function submitVisit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);
    const formData = new FormData(event.currentTarget);
    const preferredDate = String(formData.get("preferred_date") || "");
    const today = new Date();
    const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
    if (preferredDate < localToday) {
      setError("Pilih tanggal hari ini atau setelahnya.");
      setIsSubmitting(false);
      return;
    }
    const payload = Object.fromEntries(formData.entries());
    payload.participant_count = Number(payload.participant_count) as unknown as FormDataEntryValue;
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/visits`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.detail || "Pengajuan belum dapat dikirim.");
      setResult(body);
      event.currentTarget.reset();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Tidak dapat terhubung ke server.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <SiteHeader />
      <main className="form-page page-width">
        <Link className="back-link" href="/"><ArrowLeft size={16} /> Kembali ke beranda</Link>
        <div className="visit-layout">
          <section className="visit-form-card">
            <div className="form-title-row"><span className="form-title-icon"><CalendarDays size={21} /></span><span className="section-kicker">Kunjungan edukasi & kebun</span></div>
            <h1>Rencanakan kunjungan ke KWT</h1>
            <p className="form-lead">Ceritakan rencana rombongan Anda. Pengurus akan meninjau pengajuan dan mengonfirmasi jadwal.</p>
            {result ? (
              <div className="submission-success" role="status">
                <span className="success-icon"><CheckCircle2 size={26} /></span>
                <span className="section-kicker">Pengajuan terkirim</span>
                <h2>Kode booking {result.booking_code}</h2>
                <p>Status saat ini <strong>Menunggu keputusan pengurus</strong>. Slot dari sistem hanya rekomendasi sampai disetujui.</p>
                <div className="recommendation-box"><strong>{result.recommended_date ? `${result.recommended_date} · ${result.recommended_slot === "morning" ? "Pagi" : "Siang"}` : "Belum ada slot rekomendasi"}</strong><span>{result.recommendation_reason || "Pengurus akan meninjau permintaan ini."}</span></div>
                {result.conflict_warning && <p className="form-warning">Pilihan waktu awal berbenturan; rekomendasi dapat berbeda dari slot yang diminta.</p>}
                <button className="button button-primary submit-button" type="button" onClick={() => setResult(null)}>Ajukan kunjungan lain <ArrowRight size={16} /></button>
              </div>
            ) : (
              <form className="visit-form" onSubmit={submitVisit}>
                <div className="field-grid">
                  <label>Nama pemohon<input name="visitor_name" placeholder="Nama lengkap" minLength={2} maxLength={160} required /></label>
                  <label>Nomor WhatsApp<input name="phone" type="tel" inputMode="tel" placeholder="08xx xxxx xxxx" minLength={7} maxLength={40} required /></label>
                  <label className="field-wide">Sekolah / instansi <span className="optional-label">Opsional</span><input name="institution" placeholder="Nama sekolah, kampus, atau organisasi" maxLength={180} /></label>
                  <label>Jenis kunjungan<select name="visit_type" defaultValue="education" required><option value="education">Edukasi sekolah</option><option value="institution">Instansi / kampus</option><option value="general">Umum</option></select></label>
                  <label>Jumlah peserta<input name="participant_count" type="number" min="1" max="200" defaultValue="10" required /></label>
                  <label>Tanggal yang diinginkan<input name="preferred_date" type="date" required /></label>
                  <label>Waktu kunjungan<select name="preferred_slot" defaultValue="morning" required><option value="morning">Pagi</option><option value="afternoon">Siang</option></select></label>
                </div>
                {error && <p className="form-error" role="alert">{error}</p>}
                <button className="button button-primary submit-button" type="submit" disabled={isSubmitting}>{isSubmitting ? "Mengirim pengajuan…" : "Kirim pengajuan"}<ArrowRight size={17} /></button>
                <p className="form-disclaimer">Pengajuan belum berarti jadwal disetujui. Pengurus akan mengonfirmasi melalui nomor WhatsApp yang dicantumkan.</p>
              </form>
            )}
          </section>

          <aside className="visit-aside">
            <div className="aside-photo">
              <div className="aside-photo-overlay" />
              <span className="aside-location"><MapPinned size={15} /> Kwarasan, Nogotirto</span>
              <div><span className="section-kicker">Belajar dari kebun</span><h2>Tumbuh bersama alam.</h2><p>Kenali hortikultura, kolam lele, dan pupuk organik sirkular KWT.</p></div>
            </div>
            <div className="availability-card">
              <div className="panel-heading"><div><span className="heading-icon aqua"><Clock3 size={17} /></span><h2>Slot 14 hari ke depan</h2></div></div>
              {availabilityMessage && <p className="availability-message">{availabilityMessage}</p>}
              {availability.length > 0 && <div className="availability-list">{availability.slice(0, 5).map((day) => <div className="availability-row" key={day.date}><span>{new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short" }).format(new Date(`${day.date}T12:00:00`))}</span><div>{day.slots.map((slot) => <i className={slot.available ? "slot-open" : "slot-full"} key={slot.slot} title={`${slot.slot}: ${slot.available ? "tersedia" : "penuh"}`}>{slot.slot === "morning" ? "Pagi" : "Siang"}</i>)}</div></div>)}</div>}
              <p className="availability-footnote"><Leaf size={13} /> Sabtu dapat digunakan untuk piket internal; konfirmasi akhir oleh pengurus.</p>
            </div>
          </aside>
        </div>
      </main>
    </>
  );
}