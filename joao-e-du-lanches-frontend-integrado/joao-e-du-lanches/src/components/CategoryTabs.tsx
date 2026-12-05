import type { Category } from "../types";

export function CategoryTabs({ categories, onSelect }: { categories: Category[]; onSelect: (c: Category) => void }) {
  return (
    <nav className="tabs" aria-label="Categorias do cardápio">
      <div className="container tabs__row">
        {categories.map((c) => (
          <button key={c.id} type="button" className="tabs__item" onClick={() => onSelect(c)}>
            {c.name}
          </button>
        ))}
      </div>
    </nav>
  );
}
