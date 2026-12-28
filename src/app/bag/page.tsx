"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { formatRupees } from "@/data/products";
import { useCartStore } from "@/store/cart";

const emptySubscribe = () => () => {};

export default function BagPage() {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const items = useCartStore((s) => s.items);
  const updateQty = useCartStore((s) => s.updateQty);
  const removeItem = useCartStore((s) => s.removeItem);
  const [summaryShown, setSummaryShown] = useState(false);

  if (!mounted) {
    return (
      <div className="mx-auto max-w-[960px] px-5 pb-20 pt-28 sm:px-8 lg:pt-32">
        <h1 className="font-heading text-5xl font-bold text-coffee">Bag</h1>
        <p className="mt-6 text-sm text-coffee/70">Loading your bag...</p>
      </div>
    );
  }

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <div className="mx-auto max-w-[960px] px-5 pb-20 pt-28 sm:px-8 lg:pb-24 lg:pt-32">
      <h1 className="font-heading text-5xl font-bold text-coffee sm:text-6xl">
        Bag
      </h1>

      {items.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-gold/30 bg-kraft/15 p-10 text-center">
          <p className="text-base text-coffee/85">Your bag is empty.</p>
          <Link
            href="/filter-coffee"
            className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full bg-coffee px-7 py-3 text-sm font-semibold text-cream transition-colors hover:bg-gold hover:text-coffee"
          >
            Shop Filter Coffee
          </Link>
        </div>
      ) : (
        <div className="mt-10 space-y-8">
          <ul className="divide-y divide-gold/25 rounded-3xl border border-gold/30 bg-cream px-6">
            {items.map((item) => (
              <li
                key={`${item.productId}-${item.size}`}
                className="flex flex-col gap-4 py-6 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-4">
                  {item.image ? (
                    <div className="flex h-20 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-kraft/20 p-1">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-contain mix-blend-multiply"
                      />
                    </div>
                  ) : (
                    <div className="flex h-20 w-16 shrink-0 items-center justify-center rounded-xl border border-gold/40 bg-kraft/20 font-heading text-xl font-bold text-coffee">
                      S
                    </div>
                  )}

                  <div>
                    <h2 className="font-heading text-xl font-semibold text-coffee">
                      {item.name}
                    </h2>
                    <p className="mt-0.5 text-sm text-coffee/75">
                      {item.size} · {formatRupees(item.price)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-6 sm:justify-end">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updateQty(item.productId, item.size, -1)}
                      aria-label={`Decrease quantity of ${item.name}`}
                      className="h-9 w-9 rounded-full border border-coffee/25 text-base font-medium text-coffee hover:border-gold"
                    >
                      −
                    </button>
                    <span className="min-w-8 text-center text-sm font-semibold">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQty(item.productId, item.size, 1)}
                      aria-label={`Increase quantity of ${item.name}`}
                      className="h-9 w-9 rounded-full border border-coffee/25 text-base font-medium text-coffee hover:border-gold"
                    >
                      +
                    </button>
                  </div>

                  <p className="min-w-20 text-right font-heading text-xl font-bold text-coffee">
                    {formatRupees(item.price * item.quantity)}
                  </p>

                  <button
                    type="button"
                    onClick={() => removeItem(item.productId, item.size)}
                    className="text-xs text-coffee/65 underline underline-offset-4 hover:text-coffee"
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="flex flex-col items-stretch justify-between gap-5 rounded-3xl border border-gold/30 bg-kraft/20 p-7 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-coffee/70">
                Subtotal
              </p>
              <p className="mt-1 font-heading text-4xl font-bold text-coffee">
                {formatRupees(subtotal)}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setSummaryShown(true)}
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-coffee px-9 py-3 text-sm font-semibold text-cream transition-colors hover:bg-gold hover:text-coffee"
            >
              Order Summary
            </button>
          </div>

          {summaryShown && (
            <section
              aria-live="polite"
              className="rounded-3xl border border-gold/40 bg-cream p-7"
            >
              <h2 className="font-heading text-2xl font-bold text-coffee">
                Order Summary
              </h2>
              <ul className="mt-4 space-y-2 text-sm text-coffee/85">
                {items.map((item) => (
                  <li
                    key={`${item.productId}-${item.size}`}
                    className="flex justify-between"
                  >
                    <span>
                      {item.name} ({item.size}) × {item.quantity}
                    </span>
                    <span className="font-medium">
                      {formatRupees(item.price * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex justify-between border-t border-gold/25 pt-4 text-base font-semibold text-coffee">
                <span>Subtotal</span>
                <span>{formatRupees(subtotal)}</span>
              </div>
              <p className="mt-4 text-xs text-coffee/70">
                Online ordering is coming soon.
              </p>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
