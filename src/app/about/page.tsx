import Link from "next/link";
import { ABOUT_TEXT } from "@/data/products";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-[1440px] px-5 pb-20 pt-28 sm:px-8 lg:px-14 lg:pb-24 lg:pt-32">
      <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-gold">
            About
          </p>
          <h1 className="mt-2 font-heading text-5xl font-bold text-coffee sm:text-6xl">
            Brand story and mission
          </h1>
          <p className="mt-6 max-w-[36rem] text-lg leading-relaxed text-coffee/85">
            {ABOUT_TEXT}
          </p>
          <div className="mt-9 flex flex-wrap gap-4">
            <Link
              href="/filter-coffee"
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-coffee px-7 py-3 text-sm font-semibold text-cream transition-colors hover:bg-gold hover:text-coffee"
            >
              Shop Filter Coffee
            </Link>
            <Link
              href="/special-blends"
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-coffee/30 px-7 py-3 text-sm font-semibold text-coffee transition-colors hover:border-gold hover:text-gold"
            >
              Explore Special Blends
            </Link>
          </div>
        </div>

        <div className="flex justify-center rounded-3xl border border-gold/25 bg-kraft/20 p-10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/real/500-web.png"
            alt="Surprise Filter Coffee 500 g pouch"
            className="h-auto w-full max-w-[360px] object-contain mix-blend-multiply"
          />
        </div>
      </div>
    </div>
  );
}
