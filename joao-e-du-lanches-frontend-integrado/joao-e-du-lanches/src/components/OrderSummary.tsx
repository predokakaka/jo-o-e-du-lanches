import type { PricedLine } from "../hooks/useCartLines";
import { formatBRL } from "../utils/format";

interface Props {
  lines: PricedLine[];
  subtotalCents: number;
  /** undefined = não se aplica; null = a confirmar; número = taxa em centavos */
  deliveryFeeCents?: number | null;
  notes?: string;
}

export function OrderSummary({ lines, subtotalCents, deliveryFeeCents, notes }: Props) {
  const total = subtotalCents + (deliveryFeeCents ?? 0);
  return (
    <section className="ticket" aria-label="Resumo do pedido">
      <h2 className="ticket__title">Resumo do pedido</h2>
      <ul className="ticket__lines">
        {lines.map((l) => (
          <li key={l.productId}>
            <span>{l.quantity}× {l.name}</span>
            <span>{formatBRL(l.totalCents)}</span>
          </li>
        ))}
      </ul>
      <dl className="ticket__totals">
        <div><dt>Subtotal</dt><dd>{formatBRL(subtotalCents)}</dd></div>
        {deliveryFeeCents !== undefined && (
          <div>
            <dt>Entrega</dt>
            <dd>{deliveryFeeCents === null ? "A confirmar" : formatBRL(deliveryFeeCents)}</dd>
          </div>
        )}
        <div className="ticket__total"><dt>Total</dt><dd>{formatBRL(total)}</dd></div>
      </dl>
      {deliveryFeeCents === null && <p className="ticket__note">A taxa de entrega será confirmada pela lanchonete e não está somada ao total.</p>}
      {notes && <p className="ticket__notes"><strong>Observações:</strong> {notes}</p>}
    </section>
  );
}
