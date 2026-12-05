import { useMemo } from "react";
import { useCart } from "../context/CartContext";
import { useCatalog } from "../context/CatalogContext";
import { useEstablishment } from "../context/EstablishmentContext";
import type { CartLine } from "../types";
import { toCents } from "../utils/format";

export interface PricedLine extends CartLine {
  unitCents: number;
  totalCents: number;
  available: boolean;
}

/** Combina o carrinho com o catálogo atual (preço e disponibilidade mais recentes). */
export function useCartLines() {
  const { lines } = useCart();
  const { products, loading } = useCatalog();
  const { info } = useEstablishment();

  return useMemo(() => {
    const byId = new Map(products.map((p) => [p.id, p]));
    const priced: PricedLine[] = lines.map((l) => {
      const current = byId.get(l.productId);
      const price = current?.price ?? l.price;
      // Sem catálogo carregado não dá para confirmar; com catálogo, produto ausente = indisponível.
      const available = loading ? true : (current?.available ?? false);
      return {
        ...l,
        name: current?.name ?? l.name,
        price,
        imageUrl: current?.imageUrl ?? l.imageUrl,
        unitCents: toCents(price),
        totalCents: toCents(price) * l.quantity,
        available,
      };
    });
    const subtotalCents = priced.reduce((n, l) => n + l.totalCents, 0);
    const hasUnavailable = priced.some((l) => !l.available);
    const minOrderCents = info.minOrder ? toCents(info.minOrder) : 0;
    return { lines: priced, subtotalCents, hasUnavailable, minOrderCents, belowMinimum: subtotalCents < minOrderCents };
  }, [lines, products, loading, info.minOrder]);
}
