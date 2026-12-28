"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger);

const TOTAL_FRAMES = 151;

const STORY_SCENES = [
  {
    num: "01",
    headline: "Refresh Your Senses.",
    caption: "Real Surprise pouch on warm stone, roasted beans drifting down.",
    start: 0,
    end: 0.34,
  },
  {
    num: "02",
    headline: "Roasted with care.",
    caption: "Whole roasted beans falling into a clear glass grinder jar.",
    start: 0.34,
    end: 0.67,
  },
  {
    num: "03",
    headline: "Pour. Cover. Wait.",
    caption: "Steel gooseneck kettle pouring hot water into the filter.",
    start: 0.67,
    end: 1.0,
  },
];

function frameSrc(idx: number): string {
  const clamped = Math.max(1, Math.min(TOTAL_FRAMES, idx));
  return `/frames/story/${String(clamped).padStart(4, "0")}.webp`;
}

function subscribeReducedMotion(callback: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function StoryScrollCanvas() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const framesRef = useRef<(HTMLImageElement | null)[]>([]);
  const lastDrawnRef = useRef(-1);
  const [activeScene, setActiveScene] = useState(0);
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false
  );

  const drawFrame = (index: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Pick requested frame or nearest loaded frame so canvas never flashes blank
    let img = framesRef.current[index];
    if (!img || !img.complete || img.naturalWidth === 0) {
      for (let d = 1; d < TOTAL_FRAMES; d++) {
        const lo = framesRef.current[index - d];
        if (lo && lo.complete && lo.naturalWidth > 0) {
          img = lo;
          break;
        }
        const hi = framesRef.current[index + d];
        if (hi && hi.complete && hi.naturalWidth > 0) {
          img = hi;
          break;
        }
      }
    }
    if (!img || !img.complete || img.naturalWidth === 0) return;

    const cw = canvas.width;
    const ch = canvas.height;
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;

    // Object-fit cover math for crisp desktop fill, slight right bias keeps subject framed cleanly
    const scale = Math.max(cw / iw, ch / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = (cw - dw) * 0.5;
    const dy = (ch - dh) * 0.5;

    ctx.fillStyle = "#F7F1E6";
    ctx.fillRect(0, 0, cw, ch);
    ctx.drawImage(img, dx, dy, dw, dh);
    lastDrawnRef.current = index;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(window.innerWidth * dpr));
      canvas.height = Math.max(1, Math.round(window.innerHeight * dpr));
      drawFrame(Math.max(0, lastDrawnRef.current));
    };

    resize();
    window.addEventListener("resize", resize);

    // Preload frame 1 immediately, then progressively load remaining frames
    const list: (HTMLImageElement | null)[] = new Array(TOTAL_FRAMES).fill(null);
    framesRef.current = list;

    const loadSingle = (i: number) => {
      const img = new Image();
      img.decoding = "async";
      img.src = frameSrc(i + 1);
      img.onload = () => {
        if (i === 0 && lastDrawnRef.current < 0) drawFrame(0);
      };
      list[i] = img;
    };

    loadSingle(0);
    // Load keyframe stride first for instant responsive scrubbing across all 3 scenes
    const stride = 6;
    for (let i = stride; i < TOTAL_FRAMES; i += stride) {
      loadSingle(i);
    }
    const restTimer = window.setTimeout(() => {
      for (let i = 1; i < TOTAL_FRAMES; i++) {
        if (!list[i]) loadSingle(i);
      }
    }, 250);

    return () => {
      window.removeEventListener("resize", resize);
      window.clearTimeout(restTimer);
    };
  }, []);

  useGSAP(
    () => {
      if (reducedMotion || !sectionRef.current) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const trigger = ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top top",
        end: "+=280%",
        pin: true,
        scrub: 0.35,
        onUpdate: (self) => {
          const idx = Math.min(
            TOTAL_FRAMES - 1,
            Math.max(0, Math.round(self.progress * (TOTAL_FRAMES - 1)))
          );
          if (idx !== lastDrawnRef.current) {
            drawFrame(idx);
          }
          const sceneIdx =
            self.progress < 0.34 ? 0 : self.progress < 0.67 ? 1 : 2;
          setActiveScene((prev) => (prev === sceneIdx ? prev : sceneIdx));
        },
      });

      return () => trigger.kill();
    },
    { scope: sectionRef, dependencies: [reducedMotion] }
  );

  if (reducedMotion) {
    return (
      <div className="bg-cream">
        {STORY_SCENES.map((scene, i) => {
          const stillIdx = i === 0 ? "0015" : i === 1 ? "0085" : "0135";
          return (
            <section
              key={scene.num}
              className="relative flex min-h-svh items-end overflow-hidden border-b border-gold/25 bg-cream"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/frames/story/${stillIdx}.webp`}
                alt={scene.headline}
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-cream/92 via-cream/50 to-transparent" />
              <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 pb-16 sm:px-8 lg:px-14">
                <span className="font-heading text-5xl font-light text-gold">
                  {scene.num}
                </span>
                <h2 className="mt-2 font-heading text-5xl font-bold text-coffee">
                  {scene.headline}
                </h2>
                <p className="mt-3 max-w-[26rem] text-base text-coffee/85">
                  {scene.caption}
                </p>
              </div>
            </section>
          );
        })}
      </div>
    );
  }

  const scene = STORY_SCENES[activeScene] ?? STORY_SCENES[0];

  return (
    <div className="bg-cream">
      <section
        ref={sectionRef}
        aria-label="From Bean to Tumbler scroll story"
        className="relative h-svh w-full overflow-hidden bg-cream"
      >
        {/* Full-screen pinned canvas drawing surprise-story.mp4 WebP frames */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="absolute inset-0 h-full w-full"
        />

        {/* Soft left cream readability wash so HTML headlines stay crystal crisp */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-cream/90 via-cream/42 to-transparent sm:via-cream/25"
        />

        {/* HTML headlines & step number overlaid on top (never baked into frames) */}
        <div className="relative z-10 mx-auto flex h-full w-full max-w-[1440px] flex-col justify-between px-5 pb-10 pt-24 sm:px-8 lg:justify-center lg:px-14">
          <div className="max-w-[30rem] transition-opacity duration-300">
            <h2 className="font-heading text-[clamp(2.5rem,5.4vw,4.6rem)] font-bold leading-[1.03] tracking-[-0.02em] text-coffee">
              {scene.headline}
            </h2>
            <p className="mt-4 max-w-[24rem] text-sm leading-relaxed text-coffee/85 sm:text-base">
              {scene.caption}
            </p>
          </div>

          <div className="flex items-end justify-between lg:absolute lg:inset-x-0 lg:bottom-8 lg:mx-auto lg:max-w-[1440px] lg:px-14">
            <span
              aria-live="polite"
              className="font-heading text-5xl font-light text-gold sm:text-6xl lg:text-7xl"
            >
              {scene.num}
            </span>

            {/* Subtle 3-step indicator lines */}
            <div aria-hidden="true" className="flex items-center gap-2 pb-2">
              {STORY_SCENES.map((s, idx) => (
                <span
                  key={s.num}
                  className={`h-1 rounded-full transition-all duration-300 ${
                    idx === activeScene ? "w-10 bg-gold" : "w-4 bg-coffee/25"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
