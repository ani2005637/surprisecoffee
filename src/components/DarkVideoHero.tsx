"use client";

import Link from "next/link";

export function DarkVideoHero() {
  return (
    <section
      id="hero"
      aria-label="Surprise Coffee hero"
      className="relative flex w-full flex-col bg-coffee text-cream lg:min-h-svh lg:justify-end lg:overflow-hidden"
    >
      {/* Desktop: full-bleed looping background video; Mobile: shrinks cleanly with object-contain so pouch + giant SURPRISE stay 100% visible */}
      <div className="relative mt-16 w-full bg-coffee lg:absolute lg:inset-0 lg:mt-0">
        <video
          src="/video/surprise-dark-hero.mp4"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
          className="h-auto w-full object-contain lg:h-full lg:w-full lg:object-cover lg:object-center"
        />
        {/* Subtle bottom vignette on desktop for crisp bottom-left headline & bottom-right button contrast */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden lg:block lg:absolute lg:inset-x-0 lg:bottom-0 lg:h-48 lg:bg-gradient-to-t lg:from-coffee/90 lg:via-coffee/35 lg:to-transparent"
        />
        {/* Subtle top vignette behind cream header menu */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden lg:block lg:absolute lg:inset-x-0 lg:top-0 lg:h-32 lg:bg-gradient-to-b lg:from-coffee/85 lg:to-transparent"
        />
      </div>

      {/* Bottom HTML overlay on desktop; stacked cleanly below the video on phones */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col items-start justify-between gap-6 px-5 pb-12 pt-6 sm:px-8 lg:flex-row lg:items-end lg:px-14 lg:pb-12">
        <h1 className="font-heading text-[clamp(2.35rem,4.6vw,4rem)] font-bold leading-[1.04] tracking-[-0.015em] text-cream drop-shadow-[0_6px_22px_rgba(0,0,0,0.5)]">
          Refresh Your Senses.
        </h1>

        <Link
          href="/filter-coffee"
          className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-full bg-gold px-8 py-3 text-sm font-semibold tracking-wide text-coffee shadow-[0_10px_28px_rgba(0,0,0,0.32)] transition-colors hover:bg-cream hover:text-coffee"
        >
          Shop coffee
        </Link>
      </div>
    </section>
  );
}
