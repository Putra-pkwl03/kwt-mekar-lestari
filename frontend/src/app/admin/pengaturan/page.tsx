"use client";

import { FormEvent, useEffect, useState } from "react";
import { Check, Leaf, Save } from "lucide-react";

import { AdminGate } from "@/components/admin-gate";
import { SiteHeader } from "@/components/site-header";
import { adminFetch, responseError } from "@/lib/api";

type SoilProfile = { soil_moisture: string; soil_condition: string; growth_stage: string; organic_preference: string };
const defaultProfile: SoilProfile = { soil_moisture: "lembap", soil_condition: "gembur", growth_stage: "vegetatif", organic_preference: "pupuk_kwt" };

export default function AdminSettingsPage() {
  const [profile, setProfile] = useState<SoilProfile>(defaultProfile);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    adminFetch("/api/v1/soil-profile")
      .then(async (response) => {
        if (!response.ok) throw new Error(await responseError(response));
        return response.json();
      })
      .then(setProfile)
      .catch((loadError) => setError(loadError instanceof Error ? loadError.message : "Profil lahan belum dapat dimuat."));
  }, []);

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    setIsSaving(true);
    try {
      const response = await adminFetch("/api/v1/soil-profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      if (!response.ok) throw new Error(await responseError(response));
      setProfile(await response.json());
      setMessage("Profil lahan tersimpan dan akan menjadi nilai awal analisis berikutnya.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Pengaturan belum tersimpan.");
    } finally {
      setIsSaving(false);
    }
  }

  return <AdminGate><SiteHeader /><main className="admin-page page-width">
    <div className="page-title-row"><div><span className="section-kicker">Preferensi analisis</span><h1>Pengaturan profil lahan</h1><p>Nilai ini menjadi konteks awal saat pengurus memeriksa tanaman.</p></div></div>
    <section className="surface-panel settings-panel"><div className="panel-heading"><div><span className="heading-icon green"><Leaf size={17} /></span><h2>Kondisi umum KWT Mekar Lestari</h2></div></div><form className="settings-form" onSubmit={saveProfile}>
      <label>Kelembapan tanah<select value={profile.soil_moisture} onChange={(event) => setProfile({ ...profile, soil_moisture: event.target.value })}><option value="kering">Kering</option><option value="normal">Normal</option><option value="lembap">Lembap</option></select></label>
      <label>Kondisi tanah<select value={profile.soil_condition} onChange={(event) => setProfile({ ...profile, soil_condition: event.target.value })}><option value="gembur">Gembur</option><option value="normal">Normal</option><option value="padat">Padat</option><option value="kering">Kering</option></select></label>
      <label>Fase tanaman<select value={profile.growth_stage} onChange={(event) => setProfile({ ...profile, growth_stage: event.target.value })}><option value="bibit">Bibit</option><option value="vegetatif">Vegetatif</option><option value="generatif">Generatif</option></select></label>
      <label>Prioritas pupuk organik<select value={profile.organic_preference} onChange={(event) => setProfile({ ...profile, organic_preference: event.target.value })}><option value="pupuk_kwt">Pupuk organik KWT</option><option value="air_kolam_lele_dan_kompos">Air kolam lele dan kompos</option><option value="campuran">Campuran organik</option><option value="umum">Umum</option></select></label>
      {error && <p className="form-error field-wide">{error}</p>}{message && <p className="form-success field-wide"><Check size={15} /> {message}</p>}
      <div className="settings-actions"><p>Perubahan di sini hanya mengubah profil default. Nilai override pada satu foto tidak mengubah pengaturan ini.</p><button className="button button-primary" type="submit" disabled={isSaving}><Save size={16} /> {isSaving ? "Menyimpan…" : "Simpan profil"}</button></div>
    </form></section>
  </main></AdminGate>;
}