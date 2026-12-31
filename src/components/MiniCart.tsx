"use client";

import { useEffect, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "motion/react";
import { formatRupees } from "@/data/products";
import { useCartStore } from "@/store/cart";

const emptySubscribe = () => () => {};

export function MiniCart() {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const open = useCartStore((s) => s.miniCartOpen);
  const items = useCartStore((s) => s.items);
  const updateQty = useCartStore((s) => s.updateQty);
  const removeItem = useCartStore((s) => s.removeItem);
  const pruneInvalidItems = useCartStore((s) => s.pruneInvalidItems);
  const setMiniCartOpen = useCartStore((s) => s.setMiniCartOpen);

  useEffect(() => {
    pruneInvalidItems();
  }, [pruneInvalidItems]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMiniCartOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, setMiniCartOpen]);

  if (!mounted) return null;

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const totalQty = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Click-outside backdrop */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setMiniCartOpen(false)}
            className="fixed inset-0 z-[65] bg-coffee/45 backdrop-blur-[1px]"
          />

          {/* Slide-over right-hand Cart Drawer */}
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Shopping cart"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-y-0 right-0 z-[70] flex w-[min(28rem,100vw)] flex-col border-l border-gold/40 bg-cream text-coffee shadow-[-18px_0_48px_rgba(43,26,16,0.22)]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-gold/25 px-6 py-5">
              <div className="flex items-baseline gap-2.5">
                <h2 className="font-heading text-2xl font-bold text-coffee">
                  Cart
                </h2>
                <span className="text-sm font-medium text-coffee/65">
                  ({totalQty})
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMiniCartOpen(false)}
                aria-label="Close cart"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-coffee/20 text-sm text-coffee transition-colors hover:border-gold hover:text-gold"
              >
                ✕
              </button>
            </div>

            {/* Items list or empty state */}
            <div className="flex-1 overflow-y-auto px-6 py-4">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-16 text-center">
                  <p className="font-heading text-2xl font-semibold text-coffee">
                    Your cart is empty
                  </p>
                  <p className="mt-2 text-sm text-coffee/65">
                    Total items: 0
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-gold/25">
                  {items.map((item) => (
                    <li
                      key={`${item.productId}::${item.size}`}
                      className="flex gap-4 py-5"
                    >
                      {item.image ? (
                        <div className="flex h-20 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gold/25 bg-kraft/15 p-1.5">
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

                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="truncate font-heading text-lg font-bold leading-snug text-coffee">
                              {item.name}
                            </h3>
                            <p className="mt-0.5 text-xs text-coffee/75">
                              {item.size}
                            </p>
                          </div>
                          <p className="shrink-0 font-heading text-lg font-bold text-coffee">
                            {formatRupees(item.price * item.quantity)}
                          </p>
                        </div>

                        <p className="mt-1 text-xs text-coffee/65">
                          {formatRupees(item.price)} each
                        </p>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                updateQty(item.productId, item.size, -1)
                              }
                              aria-label={`Decrease quantity of ${item.name} (${item.size})`}
                              className="flex h-8 w-8 items-center justify-center rounded-full border border-coffee/25 text-base font-medium text-coffee transition-colors hover:border-gold"
                            >
                              −
                            </button>
                            <span
                              aria-label="Quantity"
                              className="min-w-7 text-center text-sm font-semibold"
                            >
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateQty(item.productId, item.size, 1)
                              }
                              aria-label={`Increase quantity of ${item.name} (${item.size})`}
                              className="flex h-8 w-8 items-center justify-center rounded-full border border-coffee/25 text-base font-medium text-coffee transition-colors hover:border-gold"
                            >
                              +
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeItem(item.productId, item.size)}
                            className="text-xs font-medium text-coffee/65 underline underline-offset-4 transition-colors hover:text-coffee"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Footer subtotal + Continue shopping (no checkout / no payments) */}
            <div className="border-t border-gold/25 bg-kraft/10 px-6 py-5">
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-coffee/70">
                  Subtotal
                </span>
                <span className="font-heading text-3xl font-bold text-coffee">
                  {formatRupees(subtotal)}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setMiniCartOpen(false)}
                className="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-coffee px-6 py-3 text-sm font-semibold text-cream transition-colors hover:bg-gold hover:text-coffee"
              >
                Continue shopping
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
