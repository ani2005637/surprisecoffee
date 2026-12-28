"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";

interface SlideConfig {
  src: string;
  alt: string;
  headline: string;
  camAnim: string;
  effect: "beans" | "steam";
  steamOrigin?: string; // CSS position inside the 16:9 frame matching filter/glass/cup
}

const SLIDES: SlideConfig[] = [
  {
    src: "/img/cafe-barista-1.webp",
    alt: "Tiny young barista standing on a wooden crate lifting a giant roasted coffee bean above a giant steel grinder",
    headline: "Small barista. Serious coffee.",
    camAnim: "hero-cam-1",
    effect: "beans",
  },
  {
    src: "/img/cafe-barista-2.webp",
    alt: "Tiny young barista standing on a wooden crate lifting the knobbed round lid of a giant steaming steel South Indian coffee filter",
    headline: "Pour. Cover. Wait.",
    camAnim: "hero-cam-2",
    effect: "steam",
    steamOrigin: "left-[72%] top-[41%]",
  },
  {
    src: "/img/cafe-barista-3.webp",
    alt: "Tiny young barista standing on a wooden crate pouring steaming hot milk from a giant steel jug into a tall clear glass of coffee decoction",
    headline: "Built one layer at a time.",
    camAnim: "hero-cam-3",
    effect: "steam",
    steamOrigin: "left-[70%] top-[53%]",
  },
  {
    src: "/img/cafe-barista-4.webp",
    alt: "Tiny young barista standing on a wooden crate holding up a giant cream-and-gold cup of frothy filter coffee",
    headline: "Refresh Your Senses.",
    camAnim: "hero-cam-4",
    effect: "steam",
    steamOrigin: "left-[64%] top-[33%]",
  },
];

const FLOATING_BEANS = [
  { left: "41%", top: "48%", size: 22, delay: "0s", dur: "5.2s", blur: "blur-[0.5px]" },
  { left: "49%", top: "30%", size: 16, delay: "0.9s", dur: "5.8s", blur: "blur-[1px]" },
  { left: "58%", top: "54%", size: 19, delay: "1.6s", dur: "5.4s", blur: "blur-[0.8px]" },
  { left: "66%", top: "24%", size: 14, delay: "2.3s", dur: "6.0s", blur: "blur-[1.2px]" },
  { left: "35%", top: "64%", size: 17, delay: "0.4s", dur: "5.6s", blur: "blur-[1.5px]" },
];

function subscribeReduced(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

/**
 * Simulated cinematic hero slider using the 4 real 3D-film barista stills.
 * Active-slide-only GPU motion: unique slow push-in + pan per slide, floating coffee
 * beans (slide 1), rising multi-plume steam (slides 2-4), warm hanging-lamp flicker,
 * swipe + crossfade (5 s per slide), fade-up headline/CTA, reduced-motion safe.
 */
export function BaristaHeroSlider() {
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const reducedMotion = useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  );

  const goTo = useCallback(
    (nextIdx: number) => {
      setDir(nextIdx >= index ? 1 : -1);
      setIndex((nextIdx + SLIDES.length) % SLIDES.length);
    },
    [index]
  );

  const next = useCallback(() => {
    setDir(1);
    setIndex((i) => (i + 1) % SLIDES.length);
  }, []);

  const prev = useCallback(() => {
    setDir(-1);
    setIndex((i) => (i - 1 + SLIDES.length) % SLIDES.length);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const id = window.setInterval(next, 5000);
    return () => window.clearInterval(id);
  }, [index, next, reducedMotion]);

  const active = SLIDES[index];

  return (
    <section
      id="hero"
      aria-label="Surprise Coffee featured slider"
      className="relative flex w-full flex-col bg-coffee text-cream lg:min-h-svh lg:justify-center lg:overflow-hidden"
    >
      {/* Background stage: full-bleed on laptop/desktop, exact 16:9 on phone so face is never cropped */}
      <div className="relative mt-16 aspect-[16/9] w-full overflow-hidden bg-coffee lg:absolute lg:inset-0 lg:mt-0 lg:aspect-auto">
        {SLIDES.map((slide, i) => {
          const isCurrent = i === index;
          const inactiveShift = dir === 1 ? "-translate-x-6" : "translate-x-6";
          return (
            <div
              key={slide.src}
              aria-hidden={!isCurrent}
              className={`absolute inset-0 transition-all duration-[950ms] ease-out ${
                isCurrent
                  ? "z-10 translate-x-0 opacity-100"
                  : `z-0 ${inactiveShift} opacity-0`
              }`}
            >
              {/* Camera movement: unique slow push-in + gentle side pan (active slide only) */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                key={isCurrent ? `active-${index}` : `idle-${i}`}
                src={slide.src}
                alt={slide.alt}
                style={{
                  transformOrigin: "74% 28%",
                  animation:
                    isCurrent && !reducedMotion
                      ? `${slide.camAnim} 5.4s cubic-bezier(0.22, 0.61, 0.36, 1) forwards`
                      : "none",
                }}
                className="h-full w-full object-cover object-[74%_22%]"
              />

              {/* Warm hanging-lamp flicker glows (active slide only, never under reduced motion) */}
              {isCurrent && !reducedMotion && (
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
                  <span
                    style={{ animation: "hero-lamp-flicker 3.6s ease-in-out infinite" }}
                    className="absolute left-[40%] top-[10%] h-44 w-44 rounded-full bg-gold/30 blur-3xl lg:h-72 lg:w-72"
                  />
                  <span
                    style={{ animation: "hero-lamp-flicker 4.4s ease-in-out 0.8s infinite" }}
                    className="absolute left-[63%] top-[12%] h-40 w-40 rounded-full bg-cream/25 blur-3xl lg:h-64 lg:w-64"
                  />
                </div>
              )}

              {/* Floating roasted coffee beans (Slide 1 only) */}
              {isCurrent && !reducedMotion && slide.effect === "beans" && (
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
                  {FLOATING_BEANS.map((b, bi) => (
                    <svg
                      key={bi}
                      width={b.size}
                      height={Math.round(b.size * 1.32)}
                      viewBox="0 0 24 32"
                      fill="none"
                      style={{
                        left: b.left,
                        top: b.top,
                        animation: `hero-bean-drift ${b.dur} ease-in-out ${b.delay} infinite`,
                      }}
                      className={`absolute ${b.blur}`}
                    >
                      <ellipse cx="12" cy="16" rx="10" ry="14" fill="#2B1A10" stroke="#B5994E" strokeOpacity="0.45" strokeWidth="1" />
                      <path d="M12 4 C8 12, 16 20, 12 28" stroke="#CBA673" strokeOpacity="0.7" strokeWidth="1.4" strokeLinecap="round" />
                    </svg>
                  ))}
                </div>
              )}

              {/* Soft rising multi-plume steam wisps (Slides 2, 3, and 4) */}
              {isCurrent && !reducedMotion && slide.effect === "steam" && (
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute ${slide.steamOrigin ?? "left-[56%] top-[52%]"}`}
                >
                  {[
                    { left: "-10px", w: "w-14 h-24 lg:w-24 lg:h-36", delay: "0s", dur: "4.1s", anim: "hero-steam-rise" },
                    { left: "12px", w: "w-16 h-28 lg:w-28 lg:h-40", delay: "1.1s", dur: "4.6s", anim: "hero-steam-sway" },
                    { left: "2px", w: "w-12 h-22 lg:w-20 lg:h-32", delay: "2.3s", dur: "4.4s", anim: "hero-steam-rise" },
                  ].map((p, pi) => (
                    <span
                      key={pi}
                      style={{
                        left: p.left,
                        animation: `${p.anim} ${p.dur} ease-out ${p.delay} infinite`,
                      }}
                      className={`absolute bottom-0 rounded-full bg-gradient-to-t from-cream/40 via-cream/20 to-transparent blur-xl ${p.w}`}
                    />
                  ))}
                </div>
              )}
            </div>
          );
        })}

        {/* Subtle desktop left-third wash for crisp headline contrast */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 hidden bg-gradient-to-r from-coffee/82 via-coffee/26 to-transparent lg:block"
        />
        {/* Subtle top wash behind transparent cream header menu */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-20 hidden h-28 bg-gradient-to-b from-coffee/75 to-transparent lg:block"
        />

        {/* Prev / Next arrows positioned cleanly at edges above overlay */}
        <button
          type="button"
          onClick={prev}
          aria-label="Previous slide"
          className="absolute left-3 top-1/2 z-40 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-cream/35 bg-coffee/55 text-cream backdrop-blur-xs transition-colors hover:border-gold hover:bg-coffee/85 hover:text-gold sm:left-5 lg:h-11 lg:w-11"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>

        <button
          type="button"
          onClick={next}
          aria-label="Next slide"
          className="absolute right-3 top-1/2 z-40 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-cream/35 bg-coffee/55 text-cream backdrop-blur-xs transition-colors hover:border-gold hover:bg-coffee/85 hover:text-gold sm:right-5 lg:h-11 lg:w-11"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>

      {/* Left-third headline + gold CTA fading up on every slide change */}
      <div className="pointer-events-none relative z-30 mx-auto flex w-full max-w-[1440px] flex-col items-start px-5 pb-12 pt-7 sm:px-8 lg:px-24 lg:py-24">
        <div
          key={`copy-${index}`}
          style={{
            animation: reducedMotion
              ? "none"
              : "hero-text-up 0.72s cubic-bezier(0.22, 1, 0.36, 1) forwards",
          }}
          className="max-w-[27rem]"
        >
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-gold">
            Surprise Coffee
          </p>
          <h1
            aria-live="polite"
            className="mt-3 font-heading text-[clamp(2.4rem,4.7vw,4.2rem)] font-bold leading-[1.04] tracking-[-0.02em] text-cream drop-shadow-[0_6px_24px_rgba(0,0,0,0.45)]"
          >
            {active.headline}
          </h1>
          <Link
            href="/filter-coffee"
            className="pointer-events-auto mt-7 inline-flex min-h-12 items-center justify-center rounded-full bg-gold px-8 py-3 text-sm font-semibold tracking-wide text-coffee shadow-[0_12px_28px_rgba(0,0,0,0.28)] transition-colors hover:bg-cream hover:text-coffee"
          >
            Shop coffee
          </Link>
        </div>
      </div>

      {/* Bottom dot controls */}
      <div
        role="tablist"
        aria-label="Slide selector"
        className="relative z-30 flex items-center justify-center gap-2.5 pb-6 lg:absolute lg:inset-x-0 lg:bottom-8 lg:pb-0"
      >
        {SLIDES.map((s, i) => {
          const isCurrent = i === index;
          return (
            <button
              key={s.src}
              type="button"
              role="tab"
              aria-selected={isCurrent}
              aria-label={`Show slide ${i + 1}: ${s.headline}`}
              onClick={() => goTo(i)}
              className={`h-2.5 rounded-full transition-all duration-300 ${
                isCurrent ? "w-9 bg-gold" : "w-2.5 bg-cream/45 hover:bg-cream/80"
              }`}
            />
          );
        })}
      </div>
    </section>
  );
}
