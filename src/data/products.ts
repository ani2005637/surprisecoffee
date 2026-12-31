export interface ProductSize {
  label: string;
  price: number;
  image?: string;
}

export interface ProductItem {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  category: "filter-coffee" | "special-blends";
  image: string | null;
  sizes: ProductSize[];
  priceOnRequest?: boolean;
  // Blend label details read directly from each real pack photo
  flavor?: string;
  roastLabel?: string;
  composition?: string;
  origin?: string;
  supportsGrindOptions?: boolean;
}

export interface ComboItem {
  id: string;
  name: string;
  note?: string;
  oldPrice: number;
  price: number;
  image: string;
}

export const GRIND_FORMS = ["Ground", "Whole bean"] as const;
export type GrindForm = (typeof GRIND_FORMS)[number];

export const GRIND_SIZES = ["Coarse", "Medium", "Fine"] as const;
export type GrindSize = (typeof GRIND_SIZES)[number];

export function formatBlendOption(form: GrindForm, grindSize: GrindSize): string {
  return form === "Ground" ? `500 g · Ground · ${grindSize}` : "500 g · Whole bean";
}

export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Filter Coffee", href: "/filter-coffee" },
  { label: "Special Blends", href: "/special-blends" },
  { label: "Experience", href: "/experience" },
  { label: "How to Brew", href: "/how-to-brew" },
] as const;

export const FOOTER_COPYRIGHT = "© Surprise. All rights reserved.";

export const FILTER_COFFEE_PRODUCT: ProductItem = {
  id: "surprise-filter-coffee",
  name: "Surprise Filter Coffee",
  subtitle: "70% coffee, 30% chicory",
  description:
    "Surprise was created for people who love coffee in its many blends and brewing styles. Our aim is a subtle, well-balanced blend, graded, roasted and paired by blend experts and packed to keep it fresh.",
  category: "filter-coffee",
  image: "/real/500-web.png",
  sizes: [
    { label: "200 g", price: 165, image: "/real/200-web.png" },
    { label: "500 g", price: 410, image: "/real/500-web.png" },
  ],
};

export const TRIAL_PACK: ProductItem = {
  id: "surprise-trial-pack-50g",
  name: "50 g trial pack",
  subtitle: "70% coffee, 30% chicory",
  description: "Price on request",
  category: "filter-coffee",
  image: "/real/pouch-cutout.png",
  sizes: [],
  priceOnRequest: true,
};

// All 6 combo prices verified directly against https://surprisecoffee.in/shop/
export const FILTER_COFFEE_COMBOS: ComboItem[] = [
  {
    id: "combo-200x2",
    name: "200 g × 2",
    oldPrice: 330,
    price: 314,
    image: "/real/combo-200x2.png",
  },
  {
    id: "combo-200x5",
    name: "200 g × 5",
    oldPrice: 825,
    price: 786,
    image: "/real/combo-200x5.png",
  },
  {
    id: "combo-200x2-500",
    name: "200 g × 2 + 500 g",
    oldPrice: 740,
    price: 705,
    image: "/real/combo-200x2-500.png",
  },
  {
    id: "combo-500x2",
    name: "500 g × 2",
    oldPrice: 820,
    price: 781,
    image: "/real/combo-500x2.png",
  },
  {
    id: "combo-200-ultimate",
    name: "200 g + Ultimate Pack 1 kg",
    note: "Ultimate Pack: 1 kg, a unique hotel blend",
    oldPrice: 845,
    price: 805,
    image: "/real/combo-200-ultimate.png",
  },
  {
    id: "combo-500-ultimate",
    name: "500 g + Ultimate Pack 1 kg",
    note: "Ultimate Pack: 1 kg, a unique hotel blend",
    oldPrice: 1090,
    price: 1038,
    image: "/real/combo-500-ultimate.png",
  },
];

// All blend label facts read directly from each official black bird-label pack photo
export const SPECIAL_BLENDS: ProductItem[] = [
  {
    id: "flame-baked-woodpecker",
    name: "Flame Baked Woodpecker",
    subtitle: "500 g · Special Blend",
    description:
      "100% Robusta. Strong and earthy, dark chocolate and nut notes. Flavor: Chocolate Nuts, Earthy",
    category: "special-blends",
    image: "/real/flame-n.png",
    sizes: [{ label: "500 g", price: 500 }],
    flavor: "Chocolate Nuts, Earthy",
    roastLabel: "Medium Roasted",
    composition: "100% Robusta",
    origin: "Coorg",
    supportsGrindOptions: true,
  },
  {
    id: "red-whiskered-bulbul",
    name: "Red Whiskered Bulbul",
    subtitle: "500 g · Special Blend",
    description: "Medium roast. Rich body, mild fruit, nice crema.",
    category: "special-blends",
    image: "/real/red-n.png",
    sizes: [{ label: "500 g", price: 650 }],
    flavor: "Mild fruity & rich bodied",
    roastLabel: "Medium Roasted",
    composition: "Arabica 60%, Robusta 40%",
    origin: "Coorg",
    supportsGrindOptions: true,
  },
  {
    id: "greater-racket-tailed-drongo",
    name: "Greater Racket-Tailed Drongo",
    subtitle: "500 g · Special Blend",
    description:
      "Arabica smoothness with Robusta crema. Honey and nutty caramel.",
    category: "special-blends",
    image: "/real/greater-n.png",
    sizes: [{ label: "500 g", price: 700 }],
    flavor: "Honey, nutty caramel",
    roastLabel: "Medium Roasted",
    composition: "Arabica 80%, Robusta 20%",
    origin: "Coorg",
    supportsGrindOptions: true,
  },
  {
    id: "olive-backed-sunbird",
    name: "Olive Backed Sunbird",
    subtitle: "500 g · Special Blend",
    description: "100% Arabica. Mild and fruity, roasted hazelnut.",
    category: "special-blends",
    image: "/real/olive-n.png",
    sizes: [{ label: "500 g", price: 750 }],
    flavor: "Fruit, Hazelnut",
    roastLabel: "Medium Roasted",
    composition: "100% Arabica",
    origin: "Coorg",
    supportsGrindOptions: true,
  },
];

export const ALL_PRODUCTS: ProductItem[] = [
  FILTER_COFFEE_PRODUCT,
  ...SPECIAL_BLENDS,
];

export function getProductById(id: string): ProductItem | undefined {
  return ALL_PRODUCTS.find((p) => p.id === id);
}

export function isValidProductId(id: string): boolean {
  return (
    ALL_PRODUCTS.some((p) => p.id === id) ||
    FILTER_COFFEE_COMBOS.some((c) => c.id === id)
  );
}

export const ABOUT_TEXT =
  "Surprise was created for people who love coffee in its many blends and brewing styles. Our aim is a subtle, well-balanced blend, graded, roasted and paired by blend experts and packed to keep it fresh.";

export interface BrewStep {
  number: string;
  text: string;
  image: string | null;
  alt: string;
}

export const BREW_STEPS: BrewStep[] = [
  {
    number: "1",
    text: "Add 2 tsp coffee powder to the top of the filter.",
    image: "/img/powder.webp",
    alt: "Adult hand spooning ground coffee powder into the top of a stainless steel South Indian filter",
  },
  {
    number: "2",
    text: "Pour 50 ml hot water (92-94°C) and cover.",
    image: "/img/pour.webp",
    alt: "Steel gooseneck kettle pouring steaming hot water into a South Indian coffee filter",
  },
  {
    number: "3",
    text: "Let it brew 15 minutes.",
    image: "/img/decoction.webp",
    alt: "Cut-away close-up of thick dark coffee decoction dripping inside the lower chamber of the steel filter",
  },
  {
    number: "4",
    text: "Mix the decoction with 150 ml hot milk, add sugar to taste, serve hot.",
    image: "/img/tumbler.webp",
    alt: "Adult hand pouring frothy South Indian filter coffee from a brushed steel davara into a matching steel tumbler",
  },
];

export const BREW_TIPS = [
  "No thermometer: boil water 2 minutes, then count to 10.",
  "Full decoction takes 7 to 15 minutes.",
  "Use 1 part decoction to 4 parts thick milk.",
] as const;

export function formatRupees(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}
