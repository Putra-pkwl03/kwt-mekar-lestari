"use client";

import React, { useState } from "react";

interface NavItem {
  label: string;
  href: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Beranda", href: "#beranda" },
  { label: "Tentang", href: "#tentang" },
  { label: "Eduwisata", href: "#eduwisata" },
  { label: "Produk", href: "#produk" },
  { label: "Cek Tanaman", href: "#cek-tanaman" },
  { label: "Lokasi", href: "#lokasi" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-[#06452f]/10 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-[1440px] items-center justify-between px-4 sm:h-20 sm:px-6 lg:px-10">
        <a href="#beranda" className="flex items-center gap-2.5 sm:gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#075b43] text-[#d8ef8a] sm:h-10 sm:w-10">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5" aria-hidden="true">
              <path d="M12 22v-7" />
              <path d="M12 15C12 9 7 5 2 5c0 5 4 10 10 10Z" />
              <path d="M12 13c0-5 4-9 10-9 0 5-4 9-10 9Z" />
            </svg>
          </span>
          <div className="leading-tight">
            <span className="block font-[var(--font-jakarta)] text-sm font-extrabold text-[#06452f] sm:text-base">
              KWT Mekar Lestari
            </span>
            <span className="block text-[11px] text-[#075b43]/80">
              Kwarasan, Nogotirto, Gamping, Sleman
            </span>
          </div>
        </a>

        <nav className="hidden items-center gap-6 text-sm font-medium text-[#06452f] lg:flex">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="transition hover:text-[#075b43]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden lg:block">
          <a
            href="#reservasi"
            className="inline-flex items-center rounded-lg bg-[#075b43] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#06452f]"
          >
            Reservasi Kunjungan
          </a>
        </div>

        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-label={open ? "Tutup menu" : "Buka menu"}
          aria-expanded={open}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#075b43]/20 text-[#06452f] lg:hidden"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
            {open ? (
              <path d="M18 6 6 18M6 6l12 12" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
        </button>
      </div>

      {open && (
        <div className="border-t border-[#075b43]/15 bg-white px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-2 text-sm font-medium text-[#06452f]">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2 hover:bg-[#ddf3e3]"
              >
                {item.label}
              </a>
            ))}
            <a
              href="#reservasi"
              onClick={() => setOpen(false)}
              className="mt-2 rounded-lg bg-[#075b43] px-4 py-2.5 text-center font-semibold text-white hover:bg-[#06452f]"
            >
              Reservasi Kunjungan
            </a>
          </div>
        </div>
      )}
    </header>
  );
}