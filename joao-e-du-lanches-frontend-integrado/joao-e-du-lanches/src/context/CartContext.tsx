import { createContext, useContext, useEffect, useMemo, useReducer, type ReactNode } from "react";
import type { CartLine, Product } from "../types";

export const MAX_QTY = 20;
const STORAGE_KEY = "jed:cart:v1";

interface CartState {
  lines: CartLine[];
  notes: string;
}

type Action =
  | { type: "add"; product: Product }
  | { type: "setQty"; productId: string; quantity: number }
  | { type: "remove"; productId: string }
  | { type: "notes"; notes: string }
  | { type: "clear" };

function reducer(state: CartState, action: Action): CartState {
  switch (action.type) {
    case "add": {
      const { product } = action;
      const existing = state.lines.find((l) => l.productId === product.id);
      if (existing) {
        return {
          ...state,
          lines: state.lines.map((l) =>
            l.productId === product.id ? { ...l, quantity: Math.min(MAX_QTY, l.quantity + 1) } : l,
          ),
        };
      }
      const line: CartLine = {
        productId: product.id,
        name: product.name,
        price: product.price,
        imageUrl: product.imageUrl,
        quantity: 1,
      };
      return { ...state, lines: [...state.lines, line] };
    }
    case "setQty": {
      const quantity = Math.min(MAX_QTY, Math.floor(action.quantity));
      if (quantity <= 0) return { ...state, lines: state.lines.filter((l) => l.productId !== action.productId) };
      return { ...state, lines: state.lines.map((l) => (l.productId === action.productId ? { ...l, quantity } : l)) };
    }
    case "remove":
      return { ...state, lines: state.lines.filter((l) => l.productId !== action.productId) };
    case "notes":
      return { ...state, notes: action.notes };
    case "clear":
      return { lines: [], notes: "" };
  }
}

function load(): CartState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { lines: [], notes: "" };
    const parsed = JSON.parse(raw) as Partial<CartState>;
    const lines = (parsed.lines ?? []).filter(
      (l): l is CartLine =>
        typeof l?.productId === "string" &&
        typeof l.name === "string" &&
        typeof l.price === "number" &&
        Number.isInteger(l.quantity) &&
        l.quantity > 0,
    );
    return { lines, notes: typeof parsed.notes === "string" ? parsed.notes : "" };
  } catch {
    return { lines: [], notes: "" };
  }
}

interface CartValue extends CartState {
  count: number;
  add: (product: Product) => void;
  setQuantity: (productId: string, quantity: number) => void;
  remove: (productId: string) => void;
  setNotes: (notes: string) => void;
  clear: () => void;
}

const Ctx = createContext<CartValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* armazenamento indisponível: o carrinho funciona só na sessão */
    }
  }, [state]);

  const value = useMemo<CartValue>(
    () => ({
      ...state,
      count: state.lines.reduce((n, l) => n + l.quantity, 0),
      add: (product) => dispatch({ type: "add", product }),
      setQuantity: (productId, quantity) => dispatch({ type: "setQty", productId, quantity }),
      remove: (productId) => dispatch({ type: "remove", productId }),
      setNotes: (notes) => dispatch({ type: "notes", notes }),
      clear: () => dispatch({ type: "clear" }),
    }),
    [state],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart(): CartValue {
  const v = useContext(Ctx);
  if (!v) throw new Error("useCart fora do CartProvider");
  return v;
}
