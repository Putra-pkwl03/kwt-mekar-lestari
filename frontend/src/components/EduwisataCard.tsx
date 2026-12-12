"use client";

import React from "react";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  subtitle: string;
}

export default function SectionHeading({
  eyebrow,
  title,
  subtitle,
}: SectionHeadingProps) {
  return (
    <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-14">
      <p className="text-xs font-bold tracking-wider text-emerald-700 uppercase">
        {eyebrow}
      </p>
      <h2 className="mt-2 font-[var(--font-jakarta)] text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl lg:text-4xl">
        {title}
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-base">
        {subtitle}
      </p>
    </div>
  );
}