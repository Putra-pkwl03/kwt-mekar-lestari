"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ArrowRight, FileClock, Leaf, Search } from "lucide-react";

import { AdminGate } from "@/components/admin-gate";
import { SiteHeader } from "@/components/site-header";
import { adminFetch, API_BASE_URL, responseError } from "@/lib/api";
import { formatPlantLabel, getPlantLabelHealth } from "@/lib/plant-analysis";

type Analysis = { id: number; image_url: string; detected_label: string; confidence: number; weather_summary: string; notes: string; created_at: string | null; fertilizer_recommendation: { status?: string; recommended_fertilizer?: { primary_source?: string } | string[] } };

export default function AnalysisHistoryPage() {
  const [analyses, setAnalyses] = useState<Analysis[]>([]);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    adminFetch("/api/v1/plant-analyses?limit=100")
      .then(async (response) => {
        if (!response.ok) throw new Error(await responseError(response));
        return response.json();
      })
      .then((body) => setAnalyses(body.analyses || []))
      .catch((loadError) => setError(loadError instanceof Error ? loadError.message : "Gagal memuat riwayat."))
      .finally(() => setIsLoading(false));
  }, []);

  const filtered = analyses.filter((analysis) => analysis.detected_label.toLowerCase().includes(query.toLowerCase()));

  return <AdminGate><SiteHeader /><main className="admin-page page-width">
    <div className="page-title-row"><div><span className="section-kicker">Data pemeriksaan</span><h1>Riwayat analisis</h1><p>Hasil prediksi tanaman yang tersimpan di PostgreSQL.</p></div><span className="record-count"><FileClock size={16} /> {analyses.length} analisis</span></div>
    <section className="surface-panel history-panel">
      <div className="history-toolbar"><label className="search-field"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari nama kelas tanaman" /></label><span className="history-caption">Terbaru lebih dulu</span></div>
      {isLoading ? <p className="empty-state">Memuat riwayat…</p> : error ? <p className="form-error">{error}</p> : filtered.length === 0 ? <div className="empty-state"><span><Leaf size={23} /></span><strong>{query ? "Tidak ada hasil untuk pencarian ini." : "Belum ada analisis tersimpan."}</strong></div> : <div className="history-list">{filtered.map((analysis) => {
        const recommendation = analysis.fertilizer_recommendation?.recommended_fertilizer;
        const source = Array.isArray(recommendation) ? recommendation[0] : recommendation && typeof recommendation === "object" ? recommendation.primary_source : "Lihat rekomendasi";
        const labelHealth = getPlantLabelHealth(analysis.detected_label);
        const status = analysis.fertilizer_recommendation?.status === "needs_retake" ? "Foto perlu diulang" : labelHealth === true ? "Kelas daun sehat" : labelHealth === false ? "Indikasi gejala" : "Indikasi awal";
        return <article className="history-row" key={analysis.id}>
          <Image src={`${API_BASE_URL}${analysis.image_url}`} alt={`Foto ${analysis.detected_label}`} width={76} height={68} unoptimized className="history-image" />
          <div className="history-main"><span className="section-kicker">{analysis.created_at ? new Date(analysis.created_at).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" }) : "Waktu tidak tersedia"}</span><div className="history-label-row"><strong>{formatPlantLabel(analysis.detected_label)}</strong><span className="analysis-status">{status}</span></div><small>{analysis.weather_summary} · {analysis.notes}</small></div>
          <div className="history-confidence"><strong>{Math.round(analysis.confidence * 100)}%</strong><span>keyakinan model</span></div>
          <div className="history-recommendation"><span className="section-kicker">Pupuk utama</span><span>{source}</span></div>
          <ArrowRight className="history-arrow" size={17} />
        </article>;
      })}</div>}
    </section>
  </main></AdminGate>;
}