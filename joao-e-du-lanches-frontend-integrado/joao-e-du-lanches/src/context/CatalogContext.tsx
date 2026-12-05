import { createContext, useContext, useMemo, type ReactNode } from "react";
import { useAsync } from "../hooks/useAsync";
import { getCategories, getProducts } from "../services";
import type { Category, Product } from "../types";

interface CatalogValue {
  categories: Category[];
  products: Product[];
  loading: boolean;
  error: Error | null;
  reload: () => void;
}

const Ctx = createContext<CatalogValue | null>(null);

export function CatalogProvider({ children }: { children: ReactNode }) {
  const { data, loading, error, reload } = useAsync(
    async (signal) => {
      const [categories, products] = await Promise.all([getCategories(signal), getProducts(signal)]);
      return { categories, products };
    },
    [],
  );

  const value = useMemo<CatalogValue>(() => {
    const categories = [...(data?.categories ?? [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    return { categories, products: data?.products ?? [], loading, error, reload };
  }, [data, loading, error, reload]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCatalog(): CatalogValue {
  const v = useContext(Ctx);
  if (!v) throw new Error("useCatalog fora do CatalogProvider");
  return v;
}
