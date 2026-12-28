import Link from "next/link";
import { HeroVideoBanner } from "@/components/HeroVideoBanner";
import {
  ABOUT_TEXT,
  FILTER_COFFEE_PRODUCT,
  SPECIAL_BLENDS,
  formatRupees,
} from "@/data/products";

const MENU_CIRCLES = [
  {
    key: "fc-200",
    label: "Filter Coffee 200 g",
    price: FILTER_COFFEE_PRODUCT.sizes[0].price,
    image: "/real/200-web.png",
    href: `/product/${FILTER_COFFEE_PRODUCT.id}?size=${encodeURIComponent("200 g")}`,
    blendMultiply: true,
  },
  {
    key: "fc-500",
    label: "Filter Coffee 500 g",
    price: FILTER_COFFEE_PRODUCT.sizes[1].price,
    image: "/real/500-web.png",
    href: `/product/${FILTER_COFFEE_PRODUCT.id}?size=${encodeURIComponent("500 g")}`,
    blendMultiply: true,
  },
  ...SPECIAL_BLENDS.map((blend) => ({
    key: blend.id,
    label: blend.name,
    price: blend.sizes[0].price,
    image: blend.image ?? "",
    href: `/product/${blend.id}`,
    blendMultiply: false,
  })),
];

export default function HomePage() {
  return (
    <>
      {/* 1. Full-width looping hero video banner below the header */}
      <HeroVideoBanner />

      {/* 2. Our Passion */}
      <section className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:px-14 lg:py-24">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[0.88fr_1.12fr] lg:gap-16">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-gold">
              About Surprise
            </p>
            <h2 className="mt-2 font-heading text-4xl font-bold leading-[1.08] text-coffee sm:text-5xl">
              Our Passion
            </h2>
            <p className="mt-5 max-w-[32rem] text-base leading-relaxed text-coffee/85">
              {ABOUT_TEXT}
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/about"
                className="inline-flex min-h-11 items-center justify-center rounded-full bg-coffee px-7 py-2.5 text-sm font-semibold text-cream transition-colors hover:bg-gold hover:text-coffee"
              >
                Our Story
              </Link>
              <Link
                href="/experience"
                className="inline-flex min-h-11 items-center justify-center rounded-full border border-coffee/30 px-7 py-2.5 text-sm font-semibold text-coffee transition-colors hover:border-gold hover:text-gold"
              >
                Experience
              </Link>
            </div>
          </div>

          <div className="overflow-hidden rounded-3xl border border-gold/30 bg-coffee shadow-[0_24px_60px_rgba(43,26,16,0.16)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/img/cafe-barista-4.webp"
              alt="Young barista smiling and holding out a cup of frothy coffee"
              className="aspect-[16/9] h-full w-full object-cover object-right"
            />
          </div>
        </div>
      </section>

      {/* 3. Explore Our Menu — round product photos */}
      <section className="border-t border-gold/25 bg-kraft/15 py-20 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-14">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-gold">
                Shop
              </p>
              <h2 className="mt-2 font-heading text-4xl font-bold text-coffee sm:text-5xl">
                Explore Our Menu
              </h2>
            </div>
            <div className="flex flex-wrap gap-5 text-sm font-medium">
              <Link
                href="/filter-coffee"
                className="text-coffee underline decoration-gold underline-offset-4 hover:text-gold"
              >
                Filter Coffee & Combos
              </Link>
              <Link
                href="/special-blends"
                className="text-coffee underline decoration-gold underline-offset-4 hover:text-gold"
              >
                Special Blends
              </Link>
            </div>
          </div>

          <div className="mt-12 grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-6">
            {MENU_CIRCLES.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                className="group flex flex-col items-center text-center"
              >
                <div className="flex aspect-square w-full max-w-[190px] items-center justify-center overflow-hidden rounded-full border-2 border-gold/45 bg-cream p-4 transition-all duration-300 group-hover:scale-105 group-hover:border-gold">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.image}
                    alt={item.label}
                    className={`h-full w-full object-contain ${
                      item.blendMultiply ? "mix-blend-multiply" : "rounded-full"
                    }`}
                  />
                </div>
                <h3 className="mt-4 font-heading text-lg font-semibold leading-snug text-coffee group-hover:text-gold">
                  {item.label}
                </h3>
                <p className="mt-1 text-sm font-medium text-coffee/80">
                  {formatRupees(item.price)}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Freshly Roasted, Just For You — Blender falling beans loop */}
      <section className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:px-14 lg:py-24">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
          <div className="overflow-hidden rounded-3xl border border-gold/30 bg-kraft/20 shadow-[0_24px_60px_rgba(43,26,16,0.14)]">
            <video
              src="/video/blender-beans-bowl.mp4"
              poster="/img/blender-beans-poster.webp"
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              aria-label="Roasted coffee beans falling into a wooden bowl"
              className="aspect-[16/9] h-full w-full object-cover"
            />
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-gold">
              Roasted With Care
            </p>
            <h2 className="mt-2 font-heading text-4xl font-bold leading-[1.08] text-coffee sm:text-5xl">
              Freshly Roasted, Just For You
            </h2>
            <p className="mt-5 max-w-[30rem] text-base leading-relaxed text-coffee/85">
              Graded, roasted, and paired by blend experts and packed to keep
              every batch fresh.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/filter-coffee"
                className="inline-flex min-h-12 items-center justify-center rounded-full bg-coffee px-8 py-3 text-sm font-semibold text-cream transition-colors hover:bg-gold hover:text-coffee"
              >
                Shop coffee
              </Link>
              <Link
                href="/how-to-brew"
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-coffee/30 px-8 py-3 text-sm font-semibold text-coffee transition-colors hover:border-gold hover:text-gold"
              >
                How to Brew
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
