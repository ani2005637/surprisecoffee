"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import type { PouchViewPreset } from "./Pouch3DCanvas";

const Pouch3DCanvas = dynamic(
  () => import("./Pouch3DCanvas").then((mod) => mod.Pouch3DCanvas),
  { ssr: false }
);

interface ProductViewerProps {
  image: string | null;
  name: string;
  sizeLabel?: string;
}

/**
 * Real interactive 360° 3D pouch viewer using Three.js (@react-three/fiber) with the
 * real front and back pack photos mapped cleanly onto an inflated kraft-sided pouch.
 */
export function ProductViewer({ image, name, sizeLabel = "500 g" }: ProductViewerProps) {
  const [preset, setPreset] = useState<PouchViewPreset>("front");
  const isFilterPouch =
    image?.includes("500-web") ||
    image?.includes("200-web") ||
    image?.includes("pouch.png");
  const pouchSize: "200 g" | "500 g" = sizeLabel === "200 g" ? "200 g" : "500 g";

  if (!isFilterPouch) {
    if (image) {
      return (
        <div
          id="product-viewer-card"
          className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-3xl border border-gold/30 bg-cream p-8 lg:max-h-[560px]"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={image}
            alt={name}
            className="h-full w-full object-contain mix-blend-multiply"
          />
        </div>
      );
    }
    return (
      <div className="flex aspect-[4/3] w-full flex-col items-center justify-center rounded-3xl border border-gold/30 bg-kraft/20 p-10 text-center sm:aspect-square lg:max-h-[540px]">
        <p className="font-heading text-3xl font-bold text-coffee">{name}</p>
        <p className="mt-3 text-sm text-coffee/75">Pack photo pending</p>
      </div>
    );
  }

  return (
    <div id="product-viewer-card" className="w-full">
      <div className="relative h-[420px] w-full overflow-hidden rounded-3xl border border-gold/25 bg-kraft/20 sm:h-[520px] lg:h-[560px]">
        <span className="pointer-events-none absolute left-5 top-5 z-10 rounded-full border border-gold/40 bg-cream/90 px-3.5 py-1 text-xs font-medium text-coffee">
          Drag to rotate 360°
        </span>

        <Pouch3DCanvas sizeLabel={pouchSize} viewPreset={preset} />
      </div>

      {/* Camera jump buttons with real front/back thumbnails */}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        {(
          [
            {
              id: "front",
              label: "Front",
              thumb:
                pouchSize === "200 g"
                  ? "/real/200-web.png"
                  : "/real/500-web.png",
            },
            {
              id: "angle",
              label: "Angle",
              thumb:
                pouchSize === "200 g"
                  ? "/real/200-web.png"
                  : "/real/500-web.png",
            },
            {
              id: "back",
              label: "Back",
              thumb:
                pouchSize === "200 g"
                  ? "/real/200-back-web.png"
                  : "/real/500-back-web.png",
            },
          ] as { id: PouchViewPreset; label: string; thumb: string }[]
        ).map((item) => {
          const active = preset === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setPreset(item.id)}
              aria-pressed={active}
              className={`flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                active
                  ? "border-gold bg-gold/20 text-coffee"
                  : "border-coffee/20 text-coffee/75 hover:border-gold"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.thumb}
                alt={`${name} ${item.label}`}
                className="h-6 w-6 rounded-sm object-contain mix-blend-multiply"
              />
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
