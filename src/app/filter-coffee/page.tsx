import Link from "next/link";
import { AddToBag } from "@/components/AddToBag";
import { ProductViewer } from "@/components/ProductViewer";
import {
  FILTER_COFFEE_COMBOS,
  FILTER_COFFEE_PRODUCT,
  TRIAL_PACK,
  formatRupees,
} from "@/data/products";

export default function FilterCoffeePage() {
  return (
    <div className="mx-auto max-w-[1440px] px-5 pb-20 pt-28 sm:px-8 lg:px-14 lg:pb-24 lg:pt-32">
      <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[0.88fr_1.12fr]">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-gold">
            {FILTER_COFFEE_PRODUCT.subtitle}
          </p>
          <h1 className="mt-2 font-heading text-5xl font-bold text-coffee sm:text-6xl">
            {FILTER_COFFEE_PRODUCT.name}
          </h1>
          <p className="mt-5 max-w-[34rem] text-base leading-relaxed text-coffee/85">
            {FILTER_COFFEE_PRODUCT.description}
          </p>
        </div>

        <ProductViewer
          image={FILTER_COFFEE_PRODUCT.image}
          name={FILTER_COFFEE_PRODUCT.name}
          sizeLabel="500 g"
        />
      </div>

      {/* Single packs + clean text-only 50 g trial pack */}
      <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-3">
        {FILTER_COFFEE_PRODUCT.sizes.map((size) => (
          <article
            key={size.label}
            className="flex flex-col rounded-2xl border border-gold/30 bg-cream p-7"
          >
            <div className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl bg-kraft/15 p-5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={size.image ?? FILTER_COFFEE_PRODUCT.image ?? ""}
                alt={`${FILTER_COFFEE_PRODUCT.name} ${size.label}`}
                className="h-full w-full object-contain mix-blend-multiply"
              />
            </div>

            <p className="mt-5 text-xs uppercase tracking-[0.16em] text-coffee/65">
              {FILTER_COFFEE_PRODUCT.subtitle}
            </p>
            <h2 className="mt-1.5 font-heading text-2xl font-bold text-coffee">
              {FILTER_COFFEE_PRODUCT.name}{" "}
              <span className="whitespace-nowrap">{size.label}</span>
            </h2>
            <p className="mt-3 font-heading text-3xl font-bold text-coffee">
              {formatRupees(size.price)}
            </p>
            <div className="mt-6 flex flex-col gap-3">
              <AddToBag
                productId={FILTER_COFFEE_PRODUCT.id}
                name={FILTER_COFFEE_PRODUCT.name}
                size={size.label}
                price={size.price}
                image={size.image ?? FILTER_COFFEE_PRODUCT.image}
                className="w-full"
              />
              <Link
                href={`/product/${FILTER_COFFEE_PRODUCT.id}?size=${encodeURIComponent(size.label)}`}
                className="text-center text-xs font-medium text-coffee/75 underline underline-offset-4 hover:text-gold"
              >
                View 3D product page
              </Link>
            </div>
          </article>
        ))}

        {/* 50 g trial pack: real Surprise Filter Coffee pouch cutout (scaled down to represent sample pack) */}
        <article className="flex flex-col rounded-2xl border border-gold/35 bg-kraft/15 p-7">
          <div className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl bg-cream p-5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={TRIAL_PACK.image ?? "/real/pouch-cutout.png"}
              alt={TRIAL_PACK.name}
              className="h-[72%] w-auto object-contain drop-shadow-[0_14px_20px_rgba(43,26,16,0.22)]"
            />
          </div>

          <p className="mt-5 text-xs uppercase tracking-[0.16em] text-coffee/65">
            {TRIAL_PACK.subtitle}
          </p>
          <h2 className="mt-1.5 font-heading text-2xl font-bold text-coffee">
            {TRIAL_PACK.name}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-coffee/80">
            Sample pack for Surprise Filter Coffee.
          </p>
          <p className="mt-auto pt-6 text-base font-semibold text-gold">
            Price on request
          </p>
        </article>
      </div>

      {/* 6 Combo Packs with official shop photos, crossed-out old price, new price, Add to bag */}
      <section aria-labelledby="combos-heading" className="mt-24 border-t border-gold/25 pt-16">
        <div className="max-w-[38rem]">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-gold">
            Value Combos
          </p>
          <h2
            id="combos-heading"
            className="mt-2 font-heading text-4xl font-bold text-coffee sm:text-5xl"
          >
            Combos
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FILTER_COFFEE_COMBOS.map((combo) => (
            <article
              key={combo.id}
              className="flex flex-col rounded-2xl border border-gold/30 bg-cream p-6 transition-colors hover:border-gold"
            >
              <div className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl bg-kraft/10 p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={combo.image}
                  alt={combo.name}
                  className="h-full w-full object-contain mix-blend-multiply"
                />
              </div>

              <h3 className="mt-5 font-heading text-2xl font-bold leading-snug text-coffee">
                {combo.name}
              </h3>

              {combo.note && (
                <p className="mt-2 text-xs leading-relaxed text-coffee/75">
                  {combo.note}
                </p>
              )}

              <div className="mt-4 flex items-baseline gap-3">
                <span className="text-sm text-coffee/55 line-through">
                  {formatRupees(combo.oldPrice)}
                </span>
                <span className="font-heading text-3xl font-bold text-coffee">
                  {formatRupees(combo.price)}
                </span>
              </div>

              <div className="mt-auto pt-6">
                <AddToBag
                  productId={combo.id}
                  name={combo.name}
                  size="Combo"
                  price={combo.price}
                  image={combo.image}
                  className="w-full min-w-0"
                />
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
