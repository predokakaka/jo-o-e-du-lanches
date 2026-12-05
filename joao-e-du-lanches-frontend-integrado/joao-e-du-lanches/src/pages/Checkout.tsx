import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Button, ButtonLink } from "../components/Button";
import { Field } from "../components/Field";
import { OrderSummary } from "../components/OrderSummary";
import { useCart } from "../context/CartContext";
import { useEstablishment } from "../context/EstablishmentContext";
import { useCartLines } from "../hooks/useCartLines";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { ApiError, createOrder } from "../services";
import type { CreateOrderPayload, FulfillmentType } from "../types";
import { digitsOnly, formatPhone, toCents } from "../utils/format";
import { validateCheckout, type CheckoutForm, type FormErrors } from "../utils/validation";

const FORM_KEY = "jed:checkout:v1";

function loadSaved(): Partial<CheckoutForm> {
  try {
    const raw = sessionStorage.getItem(FORM_KEY);
    return raw ? (JSON.parse(raw) as Partial<CheckoutForm>) : {};
  } catch {
    return {};
  }
}

export default function Checkout() {
  useDocumentTitle("Finalizar pedido");
  const navigate = useNavigate();
  const { notes, clear } = useCart();
  const { info } = useEstablishment();
  const { lines, subtotalCents, hasUnavailable, belowMinimum } = useCartLines();

  const pickup = info.fulfillment?.pickup ?? true;
  const delivery = info.fulfillment?.delivery ?? true;
  const payments = info.paymentMethods ?? [];

  const [form, setForm] = useState<CheckoutForm>(() => ({
    name: "",
    phone: "",
    fulfillment: pickup ? "pickup" : "delivery",
    street: "",
    number: "",
    neighborhood: "",
    complement: "",
    reference: "",
    paymentMethod: "",
    ...loadSaved(),
  }));
  const [errors, setErrors] = useState<FormErrors>({});
  const [step, setStep] = useState<"form" | "review">("form");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  if (lines.length === 0 && !submitting) return <Navigate to="/carrinho" replace />;

  const set = <K extends keyof CheckoutForm>(key: K, value: CheckoutForm[K]) => {
    setForm((f) => {
      const next = { ...f, [key]: value };
      try { sessionStorage.setItem(FORM_KEY, JSON.stringify(next)); } catch { /* ignora */ }
      return next;
    });
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const isDelivery = form.fulfillment === "delivery";
  const feeCents = isDelivery ? (info.deliveryFee != null ? toCents(info.deliveryFee) : null) : undefined;

  const review = (e: FormEvent) => {
    e.preventDefault();
    const found = validateCheckout(form);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      document.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setStep("review");
    window.scrollTo(0, 0);
  };

  const confirm = async () => {
    setSubmitting(true);
    setSubmitError(null);
    const payload: CreateOrderPayload = {
      customer: { name: form.name.trim(), phone: digitsOnly(form.phone) },
      fulfillment: {
        type: form.fulfillment,
        ...(isDelivery
          ? {
              address: {
                street: form.street.trim(),
                number: form.number.trim(),
                neighborhood: form.neighborhood.trim(),
                complement: form.complement.trim() || undefined,
                reference: form.reference.trim() || undefined,
              },
            }
          : {}),
      },
      paymentMethod: form.paymentMethod,
      notes: notes.trim() || undefined,
      items: lines.map((l) => ({ productId: l.productId, quantity: l.quantity })),
    };
    try {
      const order = await createOrder(payload);
      try { sessionStorage.removeItem(FORM_KEY); } catch { /* ignora */ }
      clear();
      navigate(`/pedido/${encodeURIComponent(order.id)}`, { replace: true, state: { justCreated: true } });
    } catch (err) {
      setSubmitting(false);
      if (err instanceof ApiError && err.fieldErrors) {
        setErrors(err.fieldErrors as FormErrors);
        setStep("form");
      }
      setSubmitError(err instanceof ApiError ? err.message : "Não foi possível enviar o pedido. Tente novamente.");
    }
  };

  const blockers = hasUnavailable
    ? "Há itens indisponíveis no carrinho. Volte e remova-os."
    : belowMinimum
      ? "O pedido está abaixo do valor mínimo."
      : info.acceptingOrders === false
        ? "No momento não estamos recebendo pedidos pelo site."
        : null;

  if (blockers) {
    return (
      <div className="container page">
        <h1 className="h1">Finalizar pedido</h1>
        <div className="state state--error" role="alert">
          <h3>Não é possível finalizar agora</h3>
          <p>{blockers}</p>
          <ButtonLink to="/carrinho" variant="dark">Voltar ao carrinho</ButtonLink>
        </div>
      </div>
    );
  }

  const modes: { value: FulfillmentType; label: string; enabled: boolean }[] = [
    { value: "pickup", label: "Retirar na lanchonete", enabled: pickup },
    { value: "delivery", label: "Receber em casa", enabled: delivery },
  ];

  return (
    <div className="container page">
      <h1 className="h1">{step === "form" ? "Finalizar pedido" : "Confirmar pedido"}</h1>
      <div className="split">
        {step === "form" ? (
          <form className="form" onSubmit={review} noValidate>
            <fieldset>
              <legend>Seus dados</legend>
              <Field label="Nome" name="name" autoComplete="name" value={form.name} onChange={(e) => set("name", e.target.value)} error={errors.name} />
              <Field label="Telefone com DDD" name="phone" type="tel" inputMode="tel" autoComplete="tel-national" value={form.phone} onChange={(e) => set("phone", formatPhone(e.target.value))} error={errors.phone} hint="Usamos para avisar sobre o pedido." />
            </fieldset>

            <fieldset>
              <legend>Como você quer receber</legend>
              <div className="choices">
                {modes.filter((m) => m.enabled).map((m) => (
                  <label key={m.value} className={`choice ${form.fulfillment === m.value ? "is-on" : ""}`}>
                    <input type="radio" name="fulfillment" value={m.value} checked={form.fulfillment === m.value} onChange={() => set("fulfillment", m.value)} />
                    {m.label}
                  </label>
                ))}
              </div>
              {isDelivery && (
                <div className="form__grid">
                  <Field label="Rua" name="street" autoComplete="address-line1" value={form.street} onChange={(e) => set("street", e.target.value)} error={errors.street} className="span-2" />
                  <Field label="Número" name="number" value={form.number} onChange={(e) => set("number", e.target.value)} error={errors.number} />
                  <Field label="Bairro" name="neighborhood" value={form.neighborhood} onChange={(e) => set("neighborhood", e.target.value)} error={errors.neighborhood} />
                  <Field label="Complemento (opcional)" name="complement" value={form.complement} onChange={(e) => set("complement", e.target.value)} />
                  <Field label="Ponto de referência (opcional)" name="reference" value={form.reference} onChange={(e) => set("reference", e.target.value)} className="span-2" />
                </div>
              )}
            </fieldset>

            <fieldset>
              <legend>Pagamento</legend>
              <div className="choices" role="radiogroup" aria-label="Forma de pagamento">
                {payments.map((p, i) => (
                  <label key={p} className={`choice ${form.paymentMethod === p ? "is-on" : ""}`}>
                    <input type="radio" name={i === 0 ? "paymentMethod" : "paymentMethod-" + i} value={p} checked={form.paymentMethod === p} onChange={() => set("paymentMethod", p)} />
                    {p}
                  </label>
                ))}
              </div>
              {payments.length === 0 && <p className="muted">Formas de pagamento a divulgar.</p>}
              {errors.paymentMethod && <p className="field__error">{errors.paymentMethod}</p>}
              <p className="field__hint">O pagamento é feito diretamente com a lanchonete.</p>
            </fieldset>

            {submitError && <p className="notice" role="alert">{submitError}</p>}
            <div className="form__actions">
              <Button type="submit" size="lg" disabled={payments.length === 0}>Revisar pedido</Button>
              <ButtonLink to="/carrinho" variant="ghost">Voltar ao carrinho</ButtonLink>
            </div>
          </form>
        ) : (
          <div className="review">
            <section className="ticket" aria-label="Dados do pedido">
              <h2 className="ticket__title">Seus dados</h2>
              <dl className="review__list">
                <div><dt>Nome</dt><dd>{form.name.trim()}</dd></div>
                <div><dt>Telefone</dt><dd>{form.phone}</dd></div>
                <div><dt>Recebimento</dt><dd>{isDelivery ? "Entrega" : "Retirada na lanchonete"}</dd></div>
                {isDelivery && (
                  <div>
                    <dt>Endereço</dt>
                    <dd>
                      {form.street.trim()}, {form.number.trim()} – {form.neighborhood.trim()}
                      {form.complement.trim() && <>, {form.complement.trim()}</>}
                      {form.reference.trim() && <><br />Ref.: {form.reference.trim()}</>}
                    </dd>
                  </div>
                )}
                <div><dt>Pagamento</dt><dd>{form.paymentMethod}</dd></div>
              </dl>
            </section>
            {submitError && <p className="notice" role="alert">{submitError}</p>}
            <div className="form__actions">
              <Button size="lg" onClick={confirm} disabled={submitting}>{submitting ? "Enviando pedido…" : "Confirmar pedido"}</Button>
              <Button variant="ghost" onClick={() => { setStep("form"); setSubmitError(null); }} disabled={submitting}>Editar dados</Button>
            </div>
            <p className="field__hint">Ao confirmar, o pedido é enviado à lanchonete. O valor final é calculado pelo sistema. Precisa mudar algo? <Link to="/carrinho">Volte ao carrinho</Link>.</p>
          </div>
        )}

        <aside className="split__side">
          <OrderSummary lines={lines} subtotalCents={subtotalCents} deliveryFeeCents={feeCents} notes={notes.trim() || undefined} />
        </aside>
      </div>
    </div>
  );
}
