"use client";

import Image from "next/image";
import Link from "next/link";
import { ChangeEvent, FormEvent, useState } from "react";
import { ArrowRight, Camera, CheckCircle2, ImagePlus, Leaf, RotateCcw, ShieldCheck, Sparkles } from "lucide-react";

import { AdminGate } from "@/components/admin-gate";
import { SiteHeader } from "@/components/site-header";
import { adminFetch, responseError } from "@/lib/api";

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
    <div className="page-title-row"><div><span className="section-kicker">Pemeriksaan kebun</span><h1>Prediksi kondisi tanaman</h1><p>Unggah foto daun untuk melihat hasil ensemble tiga model PlantDoc.</p></div><Link className="back-link" href="/admin"><ArrowRight size={15} /> Dashboard</Link></div>
    <div className="prediction-layout">
      <section className="surface-panel prediction-form-panel">
        <div className="panel-heading"><div><span className="heading-icon green"><Camera size={17} /></span><h2>Foto daun</h2></div><span className="secure-label"><ShieldCheck size={14} /> Area pengurus</span></div>
        <form className="form-stack" onSubmit={submitCheck}>
          <label className={`upload-zone ${previewUrl ? "has-preview" : ""}`} htmlFor="plant-image">
            {previewUrl ? <Image src={previewUrl} alt="Pratinjau foto daun" fill sizes="(max-width: 760px) 100vw, 480px" className="upload-preview" unoptimized /> : <span className="upload-prompt"><span className="upload-icon"><ImagePlus size={24} /></span><strong>Pilih foto daun</strong><small>JPG, PNG, atau WebP · maksimal 10 MB</small></span>}
            <input id="plant-image" type="file" accept="image/jpeg,image/png,image/webp" onChange={chooseFile} required />
            {previewUrl && <span className="change-photo"><RotateCcw size={14} /> Ganti foto</span>}
          </label>
          <label>Kebijakan confidence<select value={policy} onChange={(event) => setPolicy(event.target.value)}><option value="70%">70% · lebih banyak hasil</option><option value="80%">80% · seimbang</option><option value="90%">90% · lebih selektif</option></select></label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button button-primary submit-button" disabled={!file || isSubmitting} type="submit">{isSubmitting ? "Menganalisis foto…" : "Analisis tanaman"}<Sparkles size={16} /></button>
          <p className="form-disclaimer">Model saat ini mengenali kelas pada dataset PlantDoc, termasuk beberapa kelas tomat, apel, dan anggur.</p>
        </form>
      </section>

      <section className="surface-panel prediction-result-panel">
        <div className="panel-heading"><div><span className="heading-icon aqua"><Leaf size={17} /></span><h2>Hasil pemeriksaan</h2></div>{result && <span className={`status-pill ${result.status === "needs_retake" ? "status-warn" : "status-approved"}`}>{result.status === "needs_retake" ? "Foto ulang" : "Selesai"}</span>}</div>
        {!result ? <div className="result-empty"><span><Camera size={28} /></span><strong>Hasil analisis akan tampil di sini</strong><small>Gunakan foto satu daun dengan cahaya merata.</small></div> : <div className="result-content">
          <div className="prediction-summary"><span className="section-kicker">Label terdeteksi</span><strong>{result.detected_crop_or_leaf}</strong><div><span>Confidence</span><b>{Math.round(result.confidence * 100)}%</b></div></div>
          <div className="recommendation-card"><span className="section-kicker">Sumber pupuk utama</span><strong>{result.recommended_fertilizer.primary_source}</strong><p>{result.recommended_fertilizer.action_summary}</p><small>{result.recommended_fertilizer.circular_note}</small></div>
          {result.field_adjustments.length > 0 && <div className="adjustment-list"><span className="section-kicker">Langkah lapangan</span>{result.field_adjustments.map((step) => <p key={step}><CheckCircle2 size={15} />{step}</p>)}</div>}
          <p className="result-disclaimer">{result.disclaimer}</p>
        </div>}
      </section>
    </div>
  </main></AdminGate>;
}