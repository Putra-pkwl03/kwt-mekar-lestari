"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { SiteHeader } from "@/components/site-header";
import { VisitRequestForm } from "@/components/visit-request-form";

export default function VisitRequestPage() {
  return (
    <>
      <SiteHeader />
      <main className="form-page page-width">
        <Link className="back-link" href="/"><ArrowLeft size={16} /> Kembali ke beranda</Link>
        <div className="page-title-row"><div><span className="section-kicker">Form publik</span><h1>Ajukan kunjungan</h1><p>Rencanakan kunjungan edukasi ke kebun KWT Mekar Lestari.</p></div></div>
        <VisitRequestForm />
      </main>
    </>
  );
}