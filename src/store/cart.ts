import { create } from "zustand";
import { persist } from "zustand/middleware";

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
  clear: () => void;
  setMiniCartOpen: (open: boolean) => void;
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
          const idx = state.items.findIndex(
            (i) => i.productId === incoming.productId && i.size === incoming.size
          );
          const nextItems =
            idx >= 0
              ? state.items.map((i, k) =>
                  k === idx ? { ...i, quantity: i.quantity + 1 } : i
                )
              : [...state.items, { ...incoming, quantity: 1 }];
          const updated: CartItem =
            idx >= 0
              ? { ...state.items[idx], quantity: state.items[idx].quantity + 1 }
              : { ...incoming, quantity: 1 };
          return {
            items: nextItems,
            lastAdded: updated,
            miniCartOpen: true,
            bagBounceTick: state.bagBounceTick + 1,
          };
        }),
      updateQty: (productId, size, delta) =>
        set((state) => ({
          items: state.items
            .map((i) =>
              i.productId === productId && i.size === size
                ? { ...i, quantity: i.quantity + delta }
                : i
            )
            .filter((i) => i.quantity > 0),
        })),
      removeItem: (productId, size) =>
        set((state) => ({
          items: state.items.filter(
            (i) => !(i.productId === productId && i.size === size)
          ),
        })),
      clear: () => set({ items: [], lastAdded: null, miniCartOpen: false }),
      setMiniCartOpen: (miniCartOpen) => set({ miniCartOpen }),
    }),
    {
      name: "surprise-coffee-bag",
      partialize: (state) => ({ items: state.items }),
    }
  )
);
