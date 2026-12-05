import { useMemo } from "react";
import { Link } from "react-router-dom";
import { CategoryTabs } from "../components/CategoryTabs";
import { ProductGrid } from "../components/ProductGrid";
import { EmptyState, ErrorState, SkeletonGrid } from "../components/StateViews";
import { useCart } from "../context/CartContext";
import { useCatalog } from "../context/CatalogContext";
import { useEstablishment } from "../context/EstablishmentContext";
import { useCartLines } from "../hooks/useCartLines";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { formatBRL } from "../utils/format";

export default function Menu() {
  useDocumentTitle("Cardápio");
  const { categories, products, loading, error, reload } = useCatalog();
  const { info } = useEstablishment();
  const { count } = useCart();
  const { subtotalCents } = useCartLines();

  const sections = useMemo(() => {
    const known = categories
      .map((c) => ({ category: c, items: products.filter((p) => p.categoryId === c.id) }))
      .filter((s) => s.items.length > 0);
    return known;
  }, [categories, products]);

  const scrollTo = (id: string) =>
    document.getElementById(`cat-${id}`)?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });

  return (
    <>
      <section className="page-head">
        <div className="container">
          <h1 className="h1">Cardápio</h1>
          <p className="page-head__lead">Escolha seus produtos e adicione ao carrinho.</p>
          {info.acceptingOrders === false && (
            <p className="notice" role="status">No momento não estamos recebendo pedidos pelo site.</p>
          )}
        </div>
      </section>

      {!loading && !error && sections.length > 0 && (
        <CategoryTabs categories={sections.map((s) => s.category)} onSelect={(c) => scrollTo(c.id)} />
      )}

      <div className="container menu">
        {loading && <SkeletonGrid />}
        {error && <ErrorState error={error} onRetry={reload} title="Não foi possível carregar o cardápio" />}
        {!loading && !error && sections.length === 0 && (
          <EmptyState title="Cardápio em preparação">Ainda não há produtos cadastrados. Volte em breve.</EmptyState>
        )}
        {sections.map(({ category, items }) => (
          <section key={category.id} id={`cat-${category.id}`} className="menu__section" aria-labelledby={`h-${category.id}`}>
            <h2 id={`h-${category.id}`} className="h2">{category.name}</h2>
            <ProductGrid products={items} />
          </section>
        ))}
      </div>

      {count > 0 && (
        <div className="cartbar">
          <div className="container cartbar__row">
            <span>{count} {count === 1 ? "item" : "itens"} · {formatBRL(subtotalCents)}</span>
            <Link to="/carrinho" className="btn btn--yellow">Ver carrinho</Link>
          </div>
        </div>
      )}
    </>
  );
}
