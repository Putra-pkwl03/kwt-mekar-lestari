"use client";

import React from "react";

export type ProductItemId =
  | "cabai"
  | "sayuran"
  | "terong"
  | "telur"
  | "lele"
  | "kompos";

interface ProductItemConfig {
  name: string;
  status: string;
  image: string;
  fallback: string;
}

const PRODUCT_ITEMS: Record<ProductItemId, ProductItemConfig> = {
  cabai: {
    name: "Cabai Segar",
    status: "Tersedia",
    image: "/images/produk-cabai.jpg",
    fallback:
      "https://images.unsplash.com/photo-1588252303782-cb80119abd6d?auto=format&fit=crop&w=500&q=80",
  },
  sayuran: {
    name: "Sayuran Segar",
    status: "Tersedia",
    image: "/images/produk-sayuran.jpg",
    fallback:
      "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=500&q=80",
  },
  terong: {
    name: "Terong",
    status: "Tersedia",
    image: "/images/produk-terong.jpg",
    fallback:
      "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=500&q=80",
  },
  telur: {
    name: "Telur Ayam",
    status: "Tersedia",
    image: "/images/produk-telur.jpg",
    fallback:
      "https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?auto=format&fit=crop&w=500&q=80",
  },
  lele: {
    name: "Lele",
    status: "Tersedia",
    image: "/images/produk-lele.jpg",
    fallback:
      "https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?auto=format&fit=crop&w=500&q=80",
  },
  kompos: {
    name: "Pupuk Kompos",
    status: "Tersedia",
    image: "/images/produk-kompos.jpg",
    fallback:
      "https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=500&q=80",
  },
};

interface ProductCardProps {
  productId: ProductItemId;
}

export default function ProductCard({ productId }: ProductCardProps) {
  const product = PRODUCT_ITEMS[productId];

  return (
    <article className="overflow-hidden rounded-xl border border-[#075b43]/15 bg-white shadow-2xs transition hover:shadow-md">
      <div className="h-28 w-full overflow-hidden bg-[#ddf3e3] sm:h-32">
        <img
          src={product.image}
          alt={product.name}
          className="h-full w-full object-cover"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = product.fallback;
          }}
        />
      </div>
      <div className="p-3 text-center">
        <h3 className="font-[var(--font-jakarta)] text-xs font-bold text-[#06452f] sm:text-sm">
          {product.name}
        </h3>
        <span className="mt-1.5 inline-block rounded-md bg-[#ddf3e3] px-2.5 py-0.5 text-[11px] font-semibold text-[#075b43]">
          {product.status}
        </span>
      </div>
    </article>
  );
}