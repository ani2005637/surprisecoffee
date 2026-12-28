import Link from "next/link";

export function HeroVideoBanner() {
  return (
    <section
      id="hero"
      aria-label="Surprise Coffee featured video"
      className="relative mt-16 w-full bg-coffee text-cream lg:mt-20"
    >
      {/* Video stage: full-width 16:9 on mobile/tablet; fits cleanly inside first screen on laptop/desktop without stretching or cropping */}
      <div className="relative w-full overflow-hidden bg-coffee">
        <video
          src="/video/coffee_homepage_video_clean.mp4"
          poster="/img/coffee-homepage-poster.webp"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-label="Tiny barista preparing Surprise Filter Coffee with roasted bean, steel filter, milk pour, and frothy cup"
          className="mx-auto block aspect-video w-full object-contain lg:h-[calc(100svh-5rem)] lg:w-auto lg:max-w-full"
        />

        {/* Soft left-edge espresso wash on desktop so text stays readable without covering barista or cup */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 hidden w-[36%] bg-gradient-to-r from-coffee/85 via-coffee/45 to-transparent lg:block"
        />

        {/* Desktop overlay copy anchored far left, completely clear of the barista and giant cup */}
        <div className="pointer-events-none absolute inset-0 hidden items-end lg:flex">
          <div className="w-full max-w-[1440px] px-10 pb-12 xl:px-14 xl:pb-16">
            <div className="max-w-[21rem] xl:max-w-[25rem]">
              <p className="text-xs font-medium uppercase tracking-[0.22em] text-gold">
                Surprise Coffee
              </p>
              <h1 className="mt-2.5 font-heading text-[clamp(2.25rem,3.6vw,3.5rem)] font-bold leading-[1.06] tracking-[-0.02em] text-cream drop-shadow-[0_6px_24px_rgba(0,0,0,0.55)]">
                Refresh Your Senses.
              </h1>
              <Link
                href="/filter-coffee"
                className="pointer-events-auto mt-6 inline-flex min-h-11 items-center justify-center rounded-full bg-gold px-7 py-2.5 text-sm font-semibold tracking-wide text-coffee shadow-[0_12px_28px_rgba(0,0,0,0.3)] transition-colors hover:bg-cream hover:text-coffee"
              >
                Shop coffee
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile & tablet copy placed cleanly below the 16:9 video */}
      <div className="px-5 pb-10 pt-6 sm:px-8 lg:hidden">
        <p className="text-xs font-medium uppercase tracking-[0.22em] text-gold">
          Surprise Coffee
        </p>
        <h1 className="mt-2 font-heading text-4xl font-bold leading-[1.06] tracking-[-0.02em] text-cream sm:text-5xl">
          Refresh Your Senses.
        </h1>
        <Link
          href="/filter-coffee"
          className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full bg-gold px-7 py-2.5 text-sm font-semibold tracking-wide text-coffee transition-colors hover:bg-cream hover:text-coffee"
        >
          Shop coffee
        </Link>
      </div>
    </section>
  );
}
