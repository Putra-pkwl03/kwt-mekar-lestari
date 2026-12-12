"use client";

import React from "react";

export type EduwisataPackageId = "paud-tk" | "pelajar" | "studi-banding";

interface PackageDetail {
  title: string;
  image: string;
  fallback: string;
  points: string[];
  quota: string;
}

const EDUWISATA_PACKAGES: Record<EduwisataPackageId, PackageDetail> = {
  "paud-tk": {
    title: "Paket Eduwisata PAUD / TK",
    image: "/images/eduwisata-paud.jpg",
    fallback:
      "https://images.unsplash.com/photo-1591857177580-dc82b9ac4e1e?auto=format&fit=crop&w=700&q=80",
    points: [
      "Pengenalan tanaman hortikultura",
      "Praktik menanam (cabai, tomat, terong, dll.)",
      "Durasi ± 2 jam",
    ],
    quota: "Kuota minimal 15 peserta",
  },
  pelajar: {
    title: "Paket Eduwisata Pelajar (SD – SMA)",
    image: "/images/eduwisata-pelajar.jpg",
    fallback:
      "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=700&q=80",
    points: [
      "Pengenalan budidaya hortikultura",
      "Praktik menanam dan perawatan tanaman",
      "Durasi ± 3 jam",
    ],
    quota: "Kuota minimal 20 peserta",
  },
  "studi-banding": {
    title: "Paket Studi Banding (Kelompok Tani / Mahasiswa)",
    image: "/images/eduwisata-banding.jpg",
    fallback:
      "https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?auto=format&fit=crop&w=700&q=80",
    points: [
      "Diskusi pertanian hortikultura",
      "Pengenalan teknologi (Computer Vision)",
      "Durasi ± 3 – 4 jam",
    ],
    quota: "Kuota minimal 15 peserta",
  },
};

interface EduwisataCardProps {
  packageId: EduwisataPackageId;
}

export default function EduwisataCard({ packageId }: EduwisataCardProps) {
  const pkg = EDUWISATA_PACKAGES[packageId];

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-[#075b43]/15 bg-white shadow-xs transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="h-44 w-full overflow-hidden bg-[#ddf3e3] sm:h-48">
        <img
          src={pkg.image}
          alt={pkg.title}
          className="h-full w-full object-cover"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = pkg.fallback;
          }}
        />
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <h3 className="font-[var(--font-jakarta)] text-base font-bold text-[#06452f] sm:text-lg">
            {pkg.title}
          </h3>
          <ul className="mt-3 space-y-2 text-xs text-[#1c2822]/85 sm:text-sm">
            {pkg.points.map((point) => (
              <li key={point} className="flex items-start gap-2">
                <span className="mt-0.5 font-bold text-[#075b43]">✓</span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-5">
          <span className="inline-block w-full rounded-lg bg-[#ddf3e3] px-3 py-2 text-center text-xs font-bold text-[#06452f]">
            {pkg.quota}
          </span>
        </div>
      </div>
    </article>
  );
}