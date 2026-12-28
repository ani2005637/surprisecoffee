import { FOOTER_COPYRIGHT } from "@/data/products";

export function Footer() {
  return (
    <footer className="border-t border-gold/40 bg-coffee text-cream">
      <div className="mx-auto flex max-w-[1440px] items-center justify-center px-5 py-9 sm:px-8 lg:px-14">
        <p className="text-sm text-cream/90">{FOOTER_COPYRIGHT}</p>
      </div>
    </footer>
  );
}
