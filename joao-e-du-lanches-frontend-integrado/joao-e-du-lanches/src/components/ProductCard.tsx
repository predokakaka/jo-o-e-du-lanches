import { useEffect, useState } from "react";
import { useCart } from "../context/CartContext";
import { useEstablishment } from "../context/EstablishmentContext";
import type { Product } from "../types";
import { formatPrice } from "../utils/format";
import { Button } from "./Button";
import { FoodImage } from "./FoodImage";
import { IconCheck, IconPlus } from "./Icons";

export function ProductCard({ product }: { product: Product }) {
  const { add } = useCart();
  const { info } = useEstablishment();
  const [justAdded, setJustAdded] = useState(false);
  const closed = info.acceptingOrders === false;
  const canOrder = product.available && !closed;

  useEffect(() => {
    if (!justAdded) return;
    const t = setTimeout(() => setJustAdded(false), 1600);
    return () => clearTimeout(t);
  }, [justAdded]);

  return (
    <article className={`product ${product.available ? "" : "product--off"}`}>
      <div className="product__media">
        <FoodImage src={product.imageUrl} alt={product.name} />
        <span className="product__price">{formatPrice(product.price)}</span>
      </div>
      <div className="product__body">
        <h3 className="product__name">{product.name}</h3>
        <p className="product__desc">{product.description}</p>
        <p className={`product__status ${product.available ? "is-on" : "is-off"}`}>
          {product.available ? "Disponível" : "Indisponível no momento"}
        </p>
        <Button
          variant={justAdded ? "dark" : "primary"}
          block
          disabled={!canOrder}
          onClick={() => {
            add(product);
            setJustAdded(true);
          }}
          aria-label={`Adicionar ${product.name} ao carrinho`}
        >
          {justAdded ? <><IconCheck width={18} height={18} /> Adicionado</> : <><IconPlus width={18} height={18} /> {canOrder ? "Adicionar" : "Indisponível"}</>}
        </Button>
      </div>
    </article>
  );
}
