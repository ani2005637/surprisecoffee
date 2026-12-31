"use client";

import { useState } from "react";
import Link from "next/link";
import { AddToBag } from "@/components/AddToBag";
import {
  GRIND_FORMS,
  GRIND_SIZES,
  formatBlendOption,
  formatRupees,
  type GrindForm,
  type GrindSize,
  type ProductItem,
} from "@/data/products";

export function BlendCard({ blend }: { blend: ProductItem }) {
  const [form, setForm] = useState<GrindForm | null>(null);
  const [grindSize, setGrindSize] = useState<GrindSize | null>(null);

  const requireOptionMessage = !form
    ? "Please choose Ground or Whole bean first."
    : form === "Ground" && !grindSize
    ? "Please choose a grind size (Coarse, Medium, or Fine)."
    : null;

  const variantLabel =
    form === "Whole bean"
      ? formatBlendOption("Whole bean", "Medium")
      : form === "Ground" && grindSize
      ? formatBlendOption("Ground", grindSize)
      : "500 g";

  return (
    <article className="flex flex-col rounded-2xl border border-gold/35 bg-cream p-6 transition-colors hover:border-gold">
      {blend.image && (
        <Link
          href={`/product/${blend.id}`}
          className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl bg-kraft/10 p-4"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={blend.image}
            alt={blend.name}
            className="h-full w-full object-contain transition-transform duration-300 hover:scale-105"
          />
        </Link>
      )}

      <p className="mt-5 text-xs uppercase tracking-[0.16em] text-coffee/65">
        {blend.subtitle}
      </p>
      <h2 className="mt-1.5 font-heading text-2xl font-bold leading-snug text-coffee">
        {blend.name}
      </h2>

      {/* Label details read directly from each official pack photo */}
      <dl className="mt-3 space-y-1 text-xs leading-relaxed text-coffee/85">
        {blend.flavor && (
          <div>
            <dt className="inline font-semibold text-coffee">Flavor: </dt>
            <dd className="inline">{blend.flavor}</dd>
          </div>
        )}
        {blend.roastLabel && (
          <div>
            <dt className="inline font-semibold text-coffee">Roast: </dt>
            <dd className="inline">{blend.roastLabel}</dd>
          </div>
        )}
        {blend.composition && (
          <div>
            <dt className="inline font-semibold text-coffee">Blend: </dt>
            <dd className="inline">{blend.composition}</dd>
          </div>
        )}
        {blend.origin && (
          <div>
            <dt className="inline font-semibold text-coffee">Origin: </dt>
            <dd className="inline">{blend.origin}</dd>
          </div>
        )}
      </dl>

      <p className="mt-4 font-heading text-3xl font-bold text-coffee">
        {formatRupees(blend.sizes[0].price)}
      </p>

      {/* Form selector: Ground / Whole bean */}
      <div className="mt-4">
        <div className="flex gap-2">
          {GRIND_FORMS.map((opt) => {
            const active = form === opt;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  setForm(opt);
                  if (opt === "Whole bean") setGrindSize(null);
                }}
                aria-pressed={active}
                className={`flex-1 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "border-gold bg-gold/25 text-coffee"
                    : "border-coffee/20 text-coffee/75 hover:border-gold"
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>

        {/* Grind size selector shown only when Ground is chosen */}
        {form === "Ground" && (
          <div className="mt-2 flex gap-1.5" role="group" aria-label="Grind size">
            {GRIND_SIZES.map((gs) => {
              const active = grindSize === gs;
              return (
                <button
                  key={gs}
                  type="button"
                  onClick={() => setGrindSize(gs)}
                  aria-pressed={active}
                  className={`flex-1 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
                    active
                      ? "border-gold bg-coffee text-cream"
                      : "border-coffee/20 text-coffee/75 hover:border-gold"
                  }`}
                >
                  {gs}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="mt-auto flex flex-col gap-3 pt-5">
        <AddToBag
          productId={blend.id}
          name={blend.name}
          size={variantLabel}
          price={blend.sizes[0].price}
          image={blend.image}
          requireOptionMessage={requireOptionMessage}
          className="w-full min-w-0 px-5"
        />
        <Link
          href={`/product/${blend.id}`}
          className="text-center text-xs font-medium text-coffee/75 underline underline-offset-4 hover:text-gold"
        >
          View details
        </Link>
      </div>
    </article>
  );
}
