import { existsSync } from "node:fs";
import path from "node:path";
import Link from "next/link";
import { StoryScrollCanvas } from "@/components/StoryScrollCanvas";

interface ExperienceScene {
  headline: string;
  image?: string;
  video?: string;
  overlayPouch?: string;
  alt: string;
  imgPosition?: string;
}

function getAvailableScenes(): ExperienceScene[] {
  const pub = (rel: string) => existsSync(path.join(process.cwd(), "public", rel));

  const all: (ExperienceScene & { ready: boolean })[] = [
    {
      headline: "Refresh Your Senses.",
      image: "/img/hero-bg.webp",
      overlayPouch: "/real/pouch-cutout.png",
      alt: "Surprise Filter Coffee pouch on warm stone counter",
      ready: pub("img/hero-bg.webp") && pub("real/pouch-cutout.png"),
    },
    {
      headline: "Roasted with care.",
      image: "/img/beans.webp",
      alt: "Whole roasted coffee beans in a glass grinder jar",
      ready: pub("img/beans.webp"),
    },
    {
      headline: "Two spoons to start.",
      image: "/img/powder.webp",
      alt: "Adult hand adding ground coffee into a South Indian steel filter",
      ready: pub("img/powder.webp"),
    },
    {
      headline: "Pour. Cover. Wait.",
      video: pub("video/pour.mp4") ? "/video/pour.mp4" : undefined,
      image: "/img/pour.webp",
      alt: "Gooseneck kettle pouring steaming hot water into a South Indian coffee filter",
      ready: pub("video/pour.mp4") || pub("img/pour.webp"),
    },
    {
      headline: "Slow and strong.",
      image: "/img/decoction.webp",
      alt: "Thick dark coffee decoction dripping inside the lower filter chamber",
      ready: pub("img/decoction.webp"),
    },
    {
      headline: "Your fresh start.",
      image: "/img/tumbler.webp",
      alt: "Adult hand pouring frothy South Indian filter coffee from a steel davara into a matching steel tumbler",
      ready: pub("img/tumbler.webp"),
      imgPosition: "object-contain bg-kraft/10",
    },
  ];

  // Show only scenes with approved media on disk (no empty boxes); renumber in order
  return all.filter((s) => s.ready);
}

export default function ExperiencePage() {
  const scenes = getAvailableScenes();

  return (
    <div className="bg-cream">
      {/* Pinned scroll-video canvas (pouch, beans, pouring scenes) */}
      <StoryScrollCanvas />

      {/* Full-width Step 7 scenes (automatically includes powder, pour.mp4, decoction, tumbler when added) */}
      <div>
        {scenes.map((scene, index) => {
          const num = String(index + 1).padStart(2, "0");
          return (
            <section
              key={scene.headline}
              className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-6 px-5 py-10 sm:gap-10 sm:px-8 sm:py-16 lg:grid-cols-[0.82fr_1.18fr] lg:gap-16 lg:px-14 lg:py-20"
            >
              <div>
                <span className="font-heading text-4xl font-light text-gold sm:text-5xl lg:text-6xl">
                  {num}
                </span>
                <h2 className="mt-2 font-heading text-3xl font-bold leading-[1.08] text-coffee sm:mt-3 sm:text-4xl lg:text-5xl">
                  {scene.headline}
                </h2>
                <Link
                  href="/filter-coffee"
                  className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full bg-coffee px-7 py-2.5 text-sm font-semibold text-cream transition-colors hover:bg-gold hover:text-coffee sm:mt-7"
                >
                  Shop coffee
                </Link>
              </div>

              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-gold/25 bg-kraft/15 sm:rounded-3xl">
                {scene.video ? (
                  <video
                    src={scene.video}
                    poster={scene.image}
                    autoPlay
                    muted
                    loop
                    playsInline
                    className="h-full w-full object-cover"
                  />
                ) : (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={scene.image}
                    alt={scene.alt}
                    className={`h-full w-full ${scene.imgPosition ?? "object-cover"}`}
                  />
                )}

                {scene.overlayPouch && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={scene.overlayPouch}
                    alt="Surprise Filter Coffee pouch"
                    className="pointer-events-none absolute bottom-[10%] right-[16%] h-[68%] w-auto object-contain drop-shadow-[0_18px_22px_rgba(43,26,16,0.34)]"
                  />
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
