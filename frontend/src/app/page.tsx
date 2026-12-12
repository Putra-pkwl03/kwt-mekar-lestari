"use client";

import React from "react";

interface VisionPreviewCardProps {
  statusLabel?: string;
  confidence?: string;
  imageSrc?: string;
}

export default function VisionPreviewCard({
  statusLabel = "Tanaman Sehat",
  confidence = "92%",
  imageSrc = "/images/daun-sehat.jpg",
}: VisionPreviewCardProps) {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-4 rounded-2xl border border-[#075b43]/15 bg-[#ddf3e3]/55 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
      <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-xl border-2 border-[#075b43] bg-[#ddf3e3] sm:h-32 sm:w-32">
        <img
          src={imageSrc}
          alt="Preview hasil analisis daun tanaman"
          className="h-full w-full object-cover"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src =
              "https://images.unsplash.com/photo-1592417817098-8f3d6ef23a28?auto=format&fit=crop&w=500&q=80";
          }}
        />
        <span className="pointer-events-none absolute inset-1.5 rounded-lg border-2 border-[#d8ef8a]" />
      </div>

      <div className="flex-1 text-center sm:text-left">
        <p className="text-xs font-bold tracking-wide text-[#06452f] uppercase">
          Hasil Analisis
        </p>
        <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#ddf3e3] px-3 py-1 text-xs font-bold text-[#06452f]">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            className="h-3.5 w-3.5 text-[#075b43]"
            aria-hidden="true"
          >
            <path d="M20 6 9 17l-5-5" />
          </svg>
          <span>{statusLabel}</span>
        </div>
        <p className="mt-2.5 text-xs text-[#06452f]/80">Tingkat Kepercayaan</p>
        <p className="font-[var(--font-jakarta)] text-xl font-extrabold text-[#06452f]">
          {confidence}
        </p>
      </div>
    </div>
  );
}