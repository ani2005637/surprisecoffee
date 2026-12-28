"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { formatRupees } from "@/data/products";
import { useCartStore } from "@/store/cart";

export function MiniCart() {
  const open = useCartStore((s) => s.miniCartOpen);
  const lastAdded = useCartStore((s) => s.lastAdded);
  const items = useCartStore((s) => s.items);
  const setMiniCartOpen = useCartStore((s) => s.setMiniCartOpen);
  const isHovered = useRef(false);
  const timerRef = useRef<number | null>(null);

  const scheduleClose = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      if (!isHovered.current) setMiniCartOpen(false);
    }, 3500);
  };

  useEffect(() => {
    if (open) scheduleClose();
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, lastAdded]);

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <AnimatePresence>
      {open && lastAdded && (
        <motion.aside
          aria-live="polite"
          aria-label="Added to bag summary"
          initial={{ opacity: 0, y: -12, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.98 }}
          transition={{ duration: 0.24, ease: "easeOut" }}
          onMouseEnter={() => {
            isHovered.current = true;
            if (timerRef.current) window.clearTimeout(timerRef.current);
          }}
          onMouseLeave={() => {
            isHovered.current = false;
            scheduleClose();
          }}
          className="fixed right-4 top-20 z-[60] w-[min(22rem,calc(100vw-2rem))] rounded-2xl border border-gold/50 bg-cream p-5 text-coffee shadow-[0_22px_50px_rgba(43,26,16,0.18)] sm:right-8 lg:top-24"
        >
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-leaf">Added to bag</p>
            <button
              type="button"
              onClick={() => setMiniCartOpen(false)}
              aria-label="Close mini cart"
              className="text-xs text-coffee/60 hover:text-coffee"
            >
              ✕
            </button>
          </div>

          <div className="mt-3 flex items-center gap-3.5">
            {lastAdded.image ? (
              <div className="flex h-14 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-kraft/20 p-1">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={lastAdded.image}
                  alt={lastAdded.name}
                  className="h-full w-full object-contain mix-blend-multiply"
                />
              </div>
            ) : (
              <div className="flex h-14 w-12 shrink-0 items-center justify-center rounded-lg border border-gold/40 bg-kraft/20 font-heading text-sm font-semibold text-coffee">
                S
              </div>
            )}

            <div className="min-w-0 text-sm">
              <p className="truncate font-semibold text-coffee">
                {lastAdded.name}
              </p>
              <p className="text-xs text-coffee/75">
                {lastAdded.size} · Qty {lastAdded.quantity} ·{" "}
                {formatRupees(lastAdded.price)}
              </p>
              <p className="mt-0.5 text-xs font-medium text-coffee">
                Subtotal: {formatRupees(subtotal)}
              </p>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2.5">
            <Link
              href="/bag"
              onClick={() => setMiniCartOpen(false)}
              className="flex-1 rounded-full border border-coffee/30 px-4 py-2 text-center text-xs font-semibold text-coffee transition-colors hover:border-coffee"
            >
              View bag
            </Link>
            <Link
              href="/bag"
              onClick={() => setMiniCartOpen(false)}
              className="flex-1 rounded-full bg-coffee px-4 py-2 text-center text-xs font-semibold text-cream transition-colors hover:bg-gold hover:text-coffee"
            >
              Checkout
            </Link>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
