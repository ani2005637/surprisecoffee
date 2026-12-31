"use client";

import { Suspense, use, useState } from "react";
import Link from "next/link";
import { notFound, useSearchParams } from "next/navigation";
import { AddToBag } from "@/components/AddToBag";
import { ProductViewer } from "@/components/ProductViewer";
import {
  GRIND_FORMS,
  GRIND_SIZES,
  formatBlendOption,
  formatRupees,
  getProductById,
  type GrindForm,
  type GrindSize,
} from "@/data/products";

function ProductDetailInner({ id }: { id: string }) {
  const searchParams = useSearchParams();
  const product = getProductById(id);

  if (!product) {
    notFound();
  }

  const initialSizeParam = searchParams.get("size");
  const matchedIdx = product.sizes.findIndex((s) => s.label === initialSizeParam);
  const initialIdx: number | null =
    product.sizes.length === 1 ? 0 : matchedIdx >= 0 ? matchedIdx : null;

  const [selectedIdx, setSelectedIdx] = useState<number | null>(initialIdx);
  const [form, setForm] = useState<GrindForm | null>(null);
  const [grindSize, setGrindSize] = useState<GrindSize | null>(null);

  const activeSize =
    selectedIdx !== null ? product.sizes[selectedIdx] : product.sizes[0];
  const activeImage = activeSize.image ?? product.image;

  const requireOptionMessage =
    product.sizes.length > 1 && selectedIdx === null
      ? "Please choose a size first."
      : product.supportsGrindOptions && !form
      ? "Please choose Ground or Whole bean first."
      : product.supportsGrindOptions && form === "Ground" && !grindSize
      ? "Please choose a grind size (Coarse, Medium, or Fine)."
      : null;

  const bagSizeLabel = product.supportsGrindOptions
    ? form === "Whole bean"
      ? formatBlendOption("Whole bean", "Medium")
      : form === "Ground" && grindSize
      ? formatBlendOption("Ground", grindSize)
      : "500 g"
    : activeSize.label;

  return (
    <div className="mx-auto max-w-[1440px] px-5 pb-20 pt-28 sm:px-8 lg:px-14 lg:pb-24 lg:pt-32">
      <Link
        href={
          product.category === "filter-coffee"
            ? "/filter-coffee"
            : "/special-blends"
        }
        className="text-xs font-medium text-coffee/75 underline underline-offset-4 hover:text-gold"
      >
        ← Back to{" "}
        {product.category === "filter-coffee"
          ? "Filter Coffee"
          : "Special Blends"}
      </Link>

      <div className="mt-8 grid grid-cols-1 items-start gap-12 lg:grid-cols-[0.88fr_1.12fr] lg:gap-16">
        <div className="lg:pt-6">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-gold">
            {product.subtitle}
          </p>

          <h1 className="mt-2 font-heading text-5xl font-bold leading-[1.06] text-coffee sm:text-6xl">
            {product.name}
          </h1>

          <p className="mt-5 font-heading text-4xl font-bold text-coffee">
            {formatRupees(activeSize.price)}
          </p>

          {product.sizes.length > 1 && (
            <div className="mt-6 flex flex-wrap items-center gap-3">
              {product.sizes.map((size, idx) => {
                const selected = idx === selectedIdx;
                return (
                  <button
                    key={size.label}
                    type="button"
                    onClick={() => setSelectedIdx(idx)}
                    aria-pressed={selected}
                    className={`rounded-md border px-5 py-2 text-sm font-medium transition-colors ${
                      selected
                        ? "border-gold bg-gold/25 text-coffee"
                        : "border-coffee/25 text-coffee/80 hover:border-gold"
                    }`}
                  >
                    {size.label}
                  </button>
                );
              })}
            </div>
          )}

          {/* Blend options: 500 g pack, Ground vs Whole bean + grind size */}
          {product.supportsGrindOptions && (
            <div className="mt-6 max-w-[22rem] space-y-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-coffee/70">
                  Format (500 g)
                </p>
                <div className="mt-2 flex gap-3">
                  {GRIND_FORMS.map((opt) => {
                    const selected = form === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setForm(opt);
                          if (opt === "Whole bean") setGrindSize(null);
                        }}
                        aria-pressed={selected}
                        className={`flex-1 rounded-md border px-4 py-2 text-sm font-medium transition-colors ${
                          selected
                            ? "border-gold bg-gold/25 text-coffee"
                            : "border-coffee/25 text-coffee/80 hover:border-gold"
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>

              {form === "Ground" && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-coffee/70">
                    Grind size
                  </p>
                  <div className="mt-2 flex gap-2.5">
                    {GRIND_SIZES.map((gs) => {
                      const selected = grindSize === gs;
                      return (
                        <button
                          key={gs}
                          type="button"
                          onClick={() => setGrindSize(gs)}
                          aria-pressed={selected}
                          className={`flex-1 rounded-md border px-3 py-2 text-xs font-medium transition-colors ${
                            selected
                              ? "border-gold bg-coffee text-cream"
                              : "border-coffee/25 text-coffee/80 hover:border-gold"
                          }`}
                        >
                          {gs}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="mt-8">
            <AddToBag
              productId={product.id}
              name={product.name}
              size={bagSizeLabel}
              price={activeSize.price}
              image={activeImage}
              requireOptionMessage={requireOptionMessage}
            />
          </div>

          <p className="mt-8 max-w-[30rem] text-sm leading-relaxed text-coffee/85">
            {product.description}
          </p>

          {(product.flavor || product.roastLabel || product.composition || product.origin) && (
            <dl className="mt-6 max-w-[30rem] space-y-2 rounded-2xl border border-gold/30 bg-kraft/10 p-5 text-sm text-coffee/90">
              {product.flavor && (
                <div className="flex justify-between gap-4">
                  <dt className="font-semibold text-coffee">Flavor</dt>
                  <dd className="text-right">{product.flavor}</dd>
                </div>
              )}
              {product.roastLabel && (
                <div className="flex justify-between gap-4">
                  <dt className="font-semibold text-coffee">Roast</dt>
                  <dd className="text-right">{product.roastLabel}</dd>
                </div>
              )}
              {product.composition && (
                <div className="flex justify-between gap-4">
                  <dt className="font-semibold text-coffee">Blend</dt>
                  <dd className="text-right">{product.composition}</dd>
                </div>
              )}
              {product.origin && (
                <div className="flex justify-between gap-4">
                  <dt className="font-semibold text-coffee">Origin</dt>
                  <dd className="text-right">{product.origin}</dd>
                </div>
              )}
            </dl>
          )}
        </div>

        <ProductViewer
          image={activeImage}
          name={product.name}
          sizeLabel={activeSize.label}
        />
      </div>
    </div>
  );
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1440px] px-5 pb-20 pt-28 sm:px-8 lg:px-14">
          <p className="text-sm text-coffee/70">Loading product...</p>
        </div>
      }
    >
      <ProductDetailInner id={id} />
    </Suspense>
  );
}
