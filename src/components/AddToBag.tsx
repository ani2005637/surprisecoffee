"use client";

import { useEffect, useRef, useState } from "react";
import { useCartStore } from "@/store/cart";
import { useRealAssets } from "./RealAssetsContext";

interface AddToBagProps {
  productId: string;
  name: string;
  size: string;
  price: number;
  image: string | null;
  requireOptionMessage?: string | null;
  className?: string;
}

type Status = "idle" | "adding" | "added";

export function AddToBag({
  productId,
  name,
  size,
  price,
  image,
  requireOptionMessage = null,
  className = "",
}: AddToBagProps) {
  const [status, setStatus] = useState<Status>("idle");
  const [validationError, setValidationError] = useState<string | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const resetTimer = useRef<number | null>(null);
  const addItem = useCartStore((s) => s.addItem);
  const { hasRealPouch } = useRealAssets();

  useEffect(() => {
    return () => {
      if (resetTimer.current) window.clearTimeout(resetTimer.current);
    };
  }, []);

  const launchFlyer = (onArrive: () => void) => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const cartEl =
      document.getElementById("header-cart-button") ??
      document.getElementById("header-bag-button");

    // Launch from the closest product card's image (so multi-card pages fly from the clicked item)
    const cardEl = buttonRef.current?.closest("article");
    const cardImg = cardEl?.querySelector("img") ?? null;
    const originEl =
      cardImg ??
      document.getElementById("product-viewer-card") ??
      buttonRef.current;

    if (reduced || !cartEl || !originEl) {
      onArrive();
      return;
    }

    const startRect = originEl.getBoundingClientRect();
    const endRect = cartEl.getBoundingClientRect();

    const flyer = document.createElement("div");
    flyer.setAttribute("aria-hidden", "true");
    flyer.style.cssText = `
      position: fixed;
      left: 0;
      top: 0;
      z-index: 90;
      width: 72px;
      height: 88px;
      border-radius: 12px;
      background: #F7F1E6;
      border: 1px solid #B5994E;
      box-shadow: 0 18px 34px rgba(43, 26, 16, 0.25);
      pointer-events: none;
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
      will-change: transform, opacity;
    `;

    if (image && (image !== "/real/pouch.png" || hasRealPouch)) {
      const img = document.createElement("img");
      img.src = image;
      img.alt = "";
      img.style.cssText = "width: 90%; height: 90%; object-fit: contain;";
      img.onerror = () => {
        img.remove();
        flyer.textContent = "S";
        flyer.style.fontFamily = "var(--font-bodoni), Georgia, serif";
        flyer.style.fontWeight = "700";
        flyer.style.color = "#2B1A10";
      };
      flyer.appendChild(img);
    } else {
      flyer.textContent = "S";
      flyer.style.fontFamily = "var(--font-bodoni), Georgia, serif";
      flyer.style.fontWeight = "700";
      flyer.style.color = "#2B1A10";
    }

    document.body.appendChild(flyer);

    const startX = startRect.left + startRect.width * 0.5 - 36;
    const startY = startRect.top + startRect.height * 0.45 - 44;
    const endX = endRect.left + endRect.width * 0.5 - 36;
    const endY = endRect.top + endRect.height * 0.5 - 44;
    const ctrlX = (startX + endX) * 0.5;
    const ctrlY = Math.min(startY, endY) - 110;

    const delay = 80;
    const duration = 640;
    const t0 = performance.now() + delay;

    const frame = (now: number) => {
      if (now < t0) {
        flyer.style.transform = `translate3d(${startX}px, ${startY}px, 0) scale(1)`;
        requestAnimationFrame(frame);
        return;
      }
      const p = Math.min(1, (now - t0) / duration);
      const ease = 1 - Math.pow(1 - p, 3);
      const u = 1 - ease;
      const x = u * u * startX + 2 * u * ease * ctrlX + ease * ease * endX;
      const y = u * u * startY + 2 * u * ease * ctrlY + ease * ease * endY;
      const scale = 1 - ease * 0.65;
      flyer.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`;
      flyer.style.opacity = String(p > 0.8 ? (1 - p) / 0.2 : 1);

      if (p < 1) {
        requestAnimationFrame(frame);
      } else {
        flyer.remove();
        onArrive();
      }
    };

    requestAnimationFrame(frame);
  };

  const handleClick = () => {
    if (status !== "idle") return;
    if (requireOptionMessage) {
      setValidationError(requireOptionMessage);
      return;
    }
    setValidationError(null);
    setStatus("adding");

    launchFlyer(() => {
      addItem({ productId, name, size, price, image });
      setStatus("added");
      resetTimer.current = window.setTimeout(() => setStatus("idle"), 2000);
    });
  };

  const showError = Boolean(requireOptionMessage && validationError);

  return (
    <div className="w-full">
      <button
        ref={buttonRef}
        type="button"
        onClick={handleClick}
        disabled={status !== "idle"}
        className={`inline-flex min-h-12 min-w-[190px] items-center justify-center gap-2 rounded-full px-8 py-3 text-sm font-semibold transition-colors ${
          status === "added"
            ? "bg-leaf text-cream"
            : status === "adding"
            ? "cursor-wait bg-coffee/85 text-cream"
            : "bg-coffee text-cream hover:bg-gold hover:text-coffee"
        } ${className}`}
      >
        {status === "adding" && (
          <>
            <span
              aria-hidden="true"
              className="h-4 w-4 animate-spin rounded-full border-2 border-cream/40 border-t-cream"
            />
            Adding...
          </>
        )}
        {status === "added" && "Added to cart ✓"}
        {status === "idle" && "Add to cart"}
      </button>
      {showError && (
        <p role="alert" className="mt-2 text-xs font-medium text-coffee">
          {requireOptionMessage}
        </p>
      )}
    </div>
  );
}
