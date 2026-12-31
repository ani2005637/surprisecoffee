"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { NAV_LINKS } from "@/data/products";
import { useCartStore } from "@/store/cart";

const emptySubscribe = () => () => {};

export function Header() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const items = useCartStore((s) => s.items);
  const bagBounceTick = useCartStore((s) => s.bagBounceTick);
  const setMiniCartOpen = useCartStore((s) => s.setMiniCartOpen);
  const pruneInvalidItems = useCartStore((s) => s.pruneInvalidItems);

  useEffect(() => {
    pruneInvalidItems();
  }, [pruneInvalidItems]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > window.innerHeight * 0.72);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  const count = mounted
    ? items.reduce((sum, item) => sum + item.quantity, 0)
    : 0;

  // Transparent cream menu over the dark hero video on Home before scrolling
  const overDarkHero = pathname === "/" && !scrolled && !menuOpen;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        overDarkHero
          ? "bg-coffee text-cream"
          : "border-b border-gold/25 bg-cream/95 text-coffee backdrop-blur-sm"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:h-20 lg:px-14">
        <Link
          href="/"
          aria-label="Surprise Coffee home"
          className={`inline-flex shrink-0 items-center transition-opacity hover:opacity-85 ${
            overDarkHero ? "rounded-full bg-cream px-2.5 py-1" : ""
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/real/logo.png"
            alt="Surprise Coffee"
            className="h-9 w-auto object-contain sm:h-11 lg:h-12"
          />
        </Link>

        {/* Desktop navigation — strictly Home, About, Filter Coffee, Special Blends, How to Brew, Bag */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-6 lg:flex xl:gap-8"
        >
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-[13.5px] font-medium transition-colors hover:text-gold ${
                  active
                    ? "text-gold"
                    : overDarkHero
                    ? "text-cream"
                    : "text-coffee"
                }`}
              >
                {link.label}
              </Link>
            );
          })}

          <motion.div
            key={bagBounceTick}
            initial={bagBounceTick > 0 ? { scale: 1 } : false}
            animate={bagBounceTick > 0 ? { scale: [1, 1.18, 0.96, 1] } : {}}
            transition={{ duration: 0.42, ease: "easeOut" }}
          >
            <button
              id="header-cart-button"
              type="button"
              onClick={() => setMiniCartOpen(true)}
              aria-label={`Cart with ${count} items`}
              className={`inline-flex items-center rounded-full px-5 py-2 text-[13px] font-medium transition-colors ${
                overDarkHero
                  ? "bg-cream text-coffee hover:bg-gold"
                  : "bg-coffee text-cream hover:bg-gold hover:text-coffee"
              }`}
            >
              Cart {count}
            </button>
          </motion.div>
        </nav>

        {/* Mobile controls */}
        <div className="flex items-center gap-2.5 lg:hidden">
          <Link
            href="/bag"
            aria-label={`Bag with ${count} items`}
            className={`inline-flex items-center rounded-full px-3.5 py-1.5 text-xs font-medium ${
              overDarkHero ? "bg-cream text-coffee" : "bg-coffee text-cream"
            }`}
          >
            Bag {count}
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-full border ${
              overDarkHero
                ? "border-cream/35 text-cream"
                : "border-coffee/25 text-coffee"
            }`}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              aria-hidden="true"
            >
              {menuOpen ? (
                <>
                  <line x1="6" y1="6" x2="18" y2="18" />
                  <line x1="6" y1="18" x2="18" y2="6" />
                </>
              ) : (
                <>
                  <line x1="4" y1="7" x2="20" y2="7" />
                  <line x1="4" y1="12" x2="20" y2="12" />
                  <line x1="4" y1="17" x2="20" y2="17" />
                </>
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {menuOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobile navigation"
          className="border-t border-gold/25 bg-cream px-5 pb-5 pt-2 text-coffee lg:hidden"
        >
          <ul className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className={`block rounded-lg px-3 py-2.5 text-sm font-medium ${
                      active ? "bg-kraft/25 text-coffee" : "text-coffee/85"
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </header>
  );
}
