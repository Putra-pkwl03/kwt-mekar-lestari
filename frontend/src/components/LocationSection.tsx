"use client";

import React from "react";

export default function LocationSection() {
  return (
    <section id="lokasi" className="bg-white pt-6">
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="overflow-hidden rounded-2xl border border-[#075b43]/15 bg-[#ddf3e3]/65 shadow-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Panel Kiri: Alamat & Kontak */}
            <div className="flex flex-col justify-between bg-[#ddf3e3] p-6 sm:p-8 lg:col-span-5">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#075b43] text-white">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0Z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                  </span>
                  <h2 className="font-[var(--font-jakarta)] text-xl font-extrabold text-[#06452f] sm:text-2xl">
                    Lokasi KWT Mekar Lestari
                  </h2>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-[#06452f]/85 sm:text-sm">
                  RT 14 / RW 09 Kwarasan, Nogotirto, Gamping, Sleman, Daerah
                  Istimewa Yogyakarta
                </p>
              </div>

              <div className="mt-6 border-t border-[#075b43]/15 pt-5">
                <h3 className="font-[var(--font-jakarta)] text-sm font-bold text-[#06452f]">
                  Informasi Kontak
                </h3>
                <div className="mt-3 space-y-2.5 text-xs font-medium text-[#06452f] sm:text-sm">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#075b43] text-[#d8ef8a] text-xs font-bold">
                      WA
                    </span>
                    <span>+62 812-3456-7890</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#075b43] text-[#d8ef8a] text-xs font-bold">
                      IG
                    </span>
                    <span>@kwt_mekar_lestari</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Panel Kanan: Pratinjau Peta */}
            <div className="relative min-h-[260px] bg-[#eef5f0] p-4 sm:min-h-[300px] sm:p-6 lg:col-span-7">
              <div className="max-w-xs rounded-xl border border-stone-200 bg-white p-3.5 shadow-sm">
                <p className="text-xs font-bold text-[#06452f]">
                  KWT Mekar Lestari
                </p>
                <p className="mt-1 text-[11px] leading-snug text-stone-600">
                  RT 14 / RW 09 Kwarasan, Nogotirto, Gamping, Sleman, DI
                  Yogyakarta 55292
                </p>
                <a
                  href="https://maps.google.com/?q=Kwarasan+Nogotirto+Gamping+Sleman"
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-block text-[11px] font-semibold text-[#075b43] hover:underline"
                >
                  Lihat peta lebih besar
                </a>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <div className="rounded-lg bg-white/90 px-3 py-1.5 text-xs font-semibold text-[#06452f] shadow-2xs">
                  Wisata Tani Nogotirto
                </div>
                <div className="rounded-lg bg-white/90 px-3 py-1.5 text-xs font-semibold text-[#06452f] shadow-2xs">
                  Kalurahan Nogotirto
                </div>
              </div>

              <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#075b43] px-3.5 py-1.5 text-xs font-bold text-white shadow">
                <span className="h-2 w-2 rounded-full bg-[#d8ef8a]" />
                <span>KWT Mekar Lestari</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Strip Fitur Bawah (#075B43) */}
      <div className="mt-10 bg-[#075b43] py-6 text-white">
        <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 gap-5 px-4 sm:grid-cols-3 sm:px-6 lg:px-10">
          <div className="flex items-center justify-center gap-3 sm:justify-start">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#06452f] text-[#d8ef8a]">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
                <path d="M12 22v-7" />
                <path d="M12 15C12 9 7 5 2 5c0 5 4 10 10 10Z" />
                <path d="M12 13c0-5 4-9 10-9 0 5-4 9-10 9Z" />
              </svg>
            </span>
            <p className="text-xs font-bold leading-snug sm:text-sm">
              Pertanian Hortikultura Berkelanjutan
            </p>
          </div>

          <div className="flex items-center justify-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#06452f] text-[#d8ef8a]">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
                <path d="M22 10v6M2 10l10-5 10 5-10 5-10-5Z" />
                <path d="M6 12v5c3 3 9 3 12 0v-5" />
              </svg>
            </span>
            <p className="text-xs font-bold leading-snug sm:text-sm">
              Edukasi Pertanian untuk Semua
            </p>
          </div>

          <div className="flex items-center justify-center gap-3 sm:justify-end">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#06452f] text-[#d8ef8a]">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
                <rect x="4" y="4" width="16" height="16" rx="2" />
                <rect x="9" y="9" width="6" height="6" />
              </svg>
            </span>
            <p className="text-xs font-bold leading-snug sm:text-sm">
              Didukung Teknologi Computer Vision
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}