import { BlendCard } from "@/components/BlendCard";
import { SPECIAL_BLENDS } from "@/data/products";

export default function SpecialBlendsPage() {
  return (
    <div className="mx-auto max-w-[1440px] px-5 pb-20 pt-28 sm:px-8 lg:px-14 lg:pb-24 lg:pt-32">
      <div className="max-w-[38rem]">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-gold">
          Four Bird-Named Blends · 500 g
        </p>
        <h1 className="mt-2 font-heading text-5xl font-bold text-coffee sm:text-6xl">
          Special Blends
        </h1>
      </div>

      <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {SPECIAL_BLENDS.map((blend) => (
          <BlendCard key={blend.id} blend={blend} />
        ))}
      </div>
    </div>
  );
}
