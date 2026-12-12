"use client";

import Image from "next/image";
import Link from "next/link";
import { ChangeEvent, FormEvent, useState } from "react";
import { AlertTriangle, ArrowRight, Camera, CheckCircle2, Droplets, ImagePlus, Leaf, RotateCcw, ShieldCheck, Sparkles } from "lucide-react";

import { AdminGate } from "@/components/admin-gate";
import { SiteHeader } from "@/components/site-header";
import { adminFetch, responseError } from "@/lib/api";
import { formatPlantLabel } from "@/lib/plant-analysis";

type PredictionResult = {
  id: number;
  image_url: string;
  prediction: { label: string; confidence: number; is_healthy: boolean; needs_retake: boolean; threshold_used: number; policy: string };
  status: string;
  detected_crop_or_leaf: string;
  confidence: number;
  recommended_fertilizer: { primary_source: string; circular_note: string; action_summary: string };
  field_adjustments: string[];
  disclaimer: string;
};

export default function PlantCheckPage() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [policy, setPolicy] = useState("80%");
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const confidencePercent = result ? Math.round(result.prediction.confidence * 100) : 0;
  const needsRetake = result?.prediction.needs_retake || false;
  const isHealthy = result?.prediction.is_healthy || false;

  function chooseFile(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0] || null;
    setFile(selected);
    setResult(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(selected ? URL.createObjectURL(selected) : "");
  }

  async function submitCheck(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) return;
    setError("");
    setIsSubmitting(true);
    const body = new FormData();
    body.set("image", file);
    body.set("policy", policy);
    try {
      const response = await adminFetch("/api/v1/plant-check", { method: "POST", body });
      if (!response.ok) throw new Error(await responseError(response));
      setResult(await response.json());
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Analisis belum dapat dijalankan.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return <AdminGate><SiteHeader /><main className="admin-page page-width">
    <div className="page-title-row"><div><span className="section-kicker">Pemeriksaan kebun</span><h1>Prediksi kondisi tanaman</h1><p>Unggah foto daun untuk mendapat indikasi awal dan saran perawatan.</p></div><Link className="back-link" href="/admin"><ArrowRight size={15} /> Dashboard</Link></div>
    <div className="prediction-layout">
      <section className="surface-panel prediction-form-panel">
        <div className="panel-heading"><div><span className="heading-icon green"><Camera size={17} /></span><h2>Foto daun</h2></div><span className="secure-label"><ShieldCheck size={14} /> Area pengurus</span></div>
        <form className="form-stack" onSubmit={submitCheck}>
          <label className={`upload-zone ${previewUrl ? "has-preview" : ""}`} htmlFor="plant-image">
            {previewUrl ? <Image src={previewUrl} alt="Pratinjau foto daun" fill sizes="(max-width: 760px) 100vw, 480px" className="upload-preview" unoptimized /> : <span className="upload-prompt"><span className="upload-icon"><ImagePlus size={24} /></span><strong>Pilih foto daun</strong><small>JPG, PNG, atau WebP · maksimal 10 MB</small></span>}
            <input id="plant-image" type="file" accept="image/jpeg,image/png,image/webp" onChange={chooseFile} required />
            {previewUrl && <span className="change-photo"><RotateCcw size={14} /> Ganti foto</span>}
          </label>
          <label>Tingkat penyaringan hasil<select value={policy} onChange={(event) => setPolicy(event.target.value)}><option value="70%">Lebih longgar · lebih banyak hasil</option><option value="80%">Seimbang · pilihan awal</option><option value="90%">Lebih ketat · lebih selektif</option></select></label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button button-primary submit-button" disabled={!file || isSubmitting} type="submit">{isSubmitting ? "Menganalisis foto…" : "Analisis tanaman"}<Sparkles size={16} /></button>
          <p className="form-disclaimer">Gunakan foto satu daun yang fokus dan bercahayanya merata. Hasil AI adalah indikasi awal, bukan diagnosis pasti.</p>
        </form>
      </section>

      <section className="surface-panel prediction-result-panel">
        <div className="panel-heading"><div><span className="heading-icon aqua"><Leaf size={17} /></span><h2>Hasil pemeriksaan</h2></div>{result && <span className={`status-pill ${result.status === "needs_retake" ? "status-warn" : "status-approved"}`}>{result.status === "needs_retake" ? "Foto ulang" : "Selesai"}</span>}</div>
        {!result ? <div className="result-empty"><span><Camera size={28} /></span><strong>Belum ada hasil pemeriksaan</strong><small>Hasil dan saran perawatan akan tampil di sini setelah foto dianalisis.</small></div> : <div className="result-content">
          <div className={`diagnosis-banner ${needsRetake ? "diagnosis-review" : isHealthy ? "diagnosis-healthy" : "diagnosis-watch"}`}>
            <span className="diagnosis-icon">{needsRetake ? <AlertTriangle size={21} /> : <Leaf size={21} />}</span>
            <div><span className="section-kicker">{needsRetake ? "Perlu foto ulang" : isHealthy ? "Indikasi kondisi baik" : "Perlu diperiksa"}</span><strong>{needsRetake ? "Foto belum cukup jelas untuk disimpulkan" : isHealthy ? "Daun tampak sehat menurut model" : "Model menemukan indikasi gejala"}</strong><p>{needsRetake ? "Ambil foto baru sebelum mengikuti saran pemupukan." : "Gunakan hasil ini sebagai pemeriksaan awal dan cocokkan dengan kondisi tanaman langsung."}</p></div>
          </div>
          <div className="prediction-summary">
            <span className="section-kicker">Kelas yang paling mirip</span>
            <strong>{formatPlantLabel(result.prediction.label || result.detected_crop_or_leaf)}</strong>
            <div className="confidence-label"><span>Skor keyakinan model</span><b>{confidencePercent}%</b></div>
            <div className="confidence-track" role="meter" aria-label="Skor keyakinan model" aria-valuemin={0} aria-valuemax={100} aria-valuenow={confidencePercent}><span style={{ width: `${confidencePercent}%` }} /></div>
            <small className="confidence-note">Skor ini menunjukkan keyakinan model pada kelas tersebut, bukan persentase akurasi diagnosis.</small>
          </div>
          <div className="recommendation-card">
            <div className="recommendation-heading"><span className="recommendation-icon"><Droplets size={18} /></span><div><span className="section-kicker">Rekomendasi perawatan</span><strong>{needsRetake ? "Tunda pemupukan" : "Langkah pemupukan"}</strong></div></div>
            <div className="recommendation-steps">
              <article><span>SUMBER PUPUK</span><p>{result.recommended_fertilizer.primary_source}</p></article>
              <article><span>CARA BERTINDAK</span><p>{result.recommended_fertilizer.action_summary}</p></article>
              <article className="recommendation-circular"><span>CATATAN KWT</span><p>{result.recommended_fertilizer.circular_note}</p></article>
            </div>
          </div>
          {result.field_adjustments.length > 0 && <div className="adjustment-list"><span className="section-kicker">Yang bisa dilakukan</span>{result.field_adjustments.map((step, index) => <p key={step}><span>{index + 1}</span><CheckCircle2 size={15} />{step}</p>)}</div>}
          <p className="result-disclaimer"><ShieldCheck size={15} />{result.disclaimer}</p>
        </div>}
      </section>
    </div>
  </main></AdminGate>;
}