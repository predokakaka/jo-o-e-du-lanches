import { Button, ButtonLink } from "../components/Button";
import { FoodImage } from "../components/FoodImage";
import { IconTrash } from "../components/Icons";
import { OrderSummary } from "../components/OrderSummary";
import { QuantityStepper } from "../components/QuantityStepper";
import { EmptyState } from "../components/StateViews";
import { useCart } from "../context/CartContext";
import { useEstablishment } from "../context/EstablishmentContext";
import { useCartLines } from "../hooks/useCartLines";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { NOTES_MAX } from "../utils/validation";
import { formatBRL } from "../utils/format";

export default function Cart() {
  useDocumentTitle("Carrinho");
  const { notes, setNotes, setQuantity, remove, clear } = useCart();
  const { info } = useEstablishment();
  const { lines, subtotalCents, hasUnavailable, belowMinimum, minOrderCents } = useCartLines();

  if (lines.length === 0) {
    return (
      <div className="container page">
        <h1 className="h1">Carrinho</h1>
        <EmptyState title="Seu carrinho está vazio" action={<ButtonLink to="/cardapio">Ver cardápio</ButtonLink>}>
          Escolha produtos no cardápio para montar seu pedido.
        </EmptyState>
      </div>
    );
  }

  const closed = info.acceptingOrders === false;
  const blocked = hasUnavailable || belowMinimum || closed;

  return (
    <div className="container page">
      <h1 className="h1">Carrinho</h1>
      <div className="split">
        <div>
          <ul className="cart-lines">
            {lines.map((l) => (
              <li key={l.productId} className={`cart-line ${l.available ? "" : "cart-line--off"}`}>
                <FoodImage src={l.imageUrl} alt={l.name} className="cart-line__img" placeholderLabel="" />
                <div className="cart-line__info">
                  <h2 className="cart-line__name">{l.name}</h2>
                  <p className="cart-line__unit">{formatBRL(l.unitCents)} cada</p>
                  {!l.available && <p className="field__error">Indisponível no momento. Remova para continuar.</p>}
                </div>
                <QuantityStepper value={l.quantity} onChange={(q) => setQuantity(l.productId, q)} label={l.name} />
                <p className="cart-line__total">{formatBRL(l.totalCents)}</p>
                <button type="button" className="icon-btn" onClick={() => remove(l.productId)} aria-label={`Remover ${l.name} do carrinho`}>
                  <IconTrash width={18} height={18} />
                </button>
              </li>
            ))}
          </ul>

          <div className="field field--area">
            <label htmlFor="notes">Observações do pedido</label>
            <textarea
              id="notes"
              rows={3}
              maxLength={NOTES_MAX}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ex.: sem cebola, molho à parte"
              aria-describedby="notes-count"
            />
            <p id="notes-count" className="field__hint">{notes.length}/{NOTES_MAX}</p>
          </div>
          <Button variant="ghost" onClick={() => { if (window.confirm("Esvaziar o carrinho?")) clear(); }}>Esvaziar carrinho</Button>
        </div>

        <aside className="split__side">
          <OrderSummary lines={lines} subtotalCents={subtotalCents} notes={notes.trim() || undefined} />
          {belowMinimum && <p className="notice">Pedido mínimo: {formatBRL(minOrderCents)}.</p>}
          {closed && <p className="notice">No momento não estamos recebendo pedidos pelo site.</p>}
          {hasUnavailable && <p className="notice">Remova os itens indisponíveis para continuar.</p>}
          {blocked ? (
            <Button block size="lg" disabled>Continuar para finalizar</Button>
          ) : (
            <ButtonLink to="/finalizar" block size="lg">Continuar para finalizar</ButtonLink>
          )}
          <ButtonLink to="/cardapio" variant="ghost" block>Adicionar mais itens</ButtonLink>
        </aside>
      </div>
    </div>
  );
}
