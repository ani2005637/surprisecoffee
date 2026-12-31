import { create } from "zustand";
import { persist } from "zustand/middleware";
import { isValidProductId } from "@/data/products";

export interface CartItem {
  productId: string;
  name: string;
  size: string;
  price: number;
  quantity: number;
  image: string | null;
}

interface CartStore {
  items: CartItem[];
  miniCartOpen: boolean;
  lastAdded: CartItem | null;
  bagBounceTick: number;
  addItem: (item: Omit<CartItem, "quantity">) => void;
  updateQty: (productId: string, size: string, delta: number) => void;
  removeItem: (productId: string, size: string) => void;
  pruneInvalidItems: () => void;
  clear: () => void;
  setMiniCartOpen: (open: boolean) => void;
}

function filterValidItems(items: CartItem[]): CartItem[] {
  if (!Array.isArray(items)) return [];
  return items.filter(
    (item) =>
      item &&
      typeof item.productId === "string" &&
      isValidProductId(item.productId) &&
      typeof item.quantity === "number" &&
      item.quantity > 0 &&
      typeof item.price === "number" &&
      Number.isFinite(item.price)
  );
}

export const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      items: [],
      miniCartOpen: false,
      lastAdded: null,
      bagBounceTick: 0,
      addItem: (incoming) =>
        set((state) => {
          const valid = filterValidItems(state.items);
          const idx = valid.findIndex(
            (i) => i.productId === incoming.productId && i.size === incoming.size
          );
          const updated: CartItem =
            idx >= 0
              ? { ...valid[idx], quantity: valid[idx].quantity + 1 }
              : { ...incoming, quantity: 1 };
          const nextItems =
            idx >= 0
              ? valid.map((i, k) => (k === idx ? updated : i))
              : [...valid, updated];
          return {
            items: nextItems,
            lastAdded: updated,
            miniCartOpen: true,
            bagBounceTick: state.bagBounceTick + 1,
          };
        }),
      updateQty: (productId, size, delta) =>
        set((state) => ({
          items: filterValidItems(state.items)
            .map((i) =>
              i.productId === productId && i.size === size
                ? { ...i, quantity: i.quantity + delta }
                : i
            )
            .filter((i) => i.quantity > 0),
        })),
      removeItem: (productId, size) =>
        set((state) => ({
          items: filterValidItems(state.items).filter(
            (i) => !(i.productId === productId && i.size === size)
          ),
        })),
      pruneInvalidItems: () =>
        set((state) => {
          const cleaned = filterValidItems(state.items);
          if (cleaned.length === state.items.length) return state;
          return { items: cleaned };
        }),
      clear: () => set({ items: [], lastAdded: null, miniCartOpen: false }),
      setMiniCartOpen: (miniCartOpen) => set({ miniCartOpen }),
    }),
    {
      name: "surprise-coffee-bag",
      partialize: (state) => ({ items: filterValidItems(state.items) }),
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        const cleaned = filterValidItems(state.items);
        if (cleaned.length !== state.items.length) {
          state.pruneInvalidItems();
        }
      },
    }
  )
);
