import { useEffect, useRef, useState, type FormEvent } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { Button, ButtonLink } from "../components/Button";
import { Field } from "../components/Field";
import { ErrorState, Loading } from "../components/StateViews";
import { useAsync } from "../hooks/useAsync";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { getOrderStatus, isAbort } from "../services";
import type { Order, OrderStatus } from "../types";
import { formatPrice } from "../utils/format";

const LABELS: Record<OrderStatus, string> = {
  pending: "Pedido recebido",
  confirmed: "Pedido confirmado",
  preparing: "Em preparo",
  ready: "Pronto",
  out_for_delivery: "Saiu para entrega",
  completed: "Finalizado",
  cancelled: "Cancelado",
};
const HELP: Record<OrderStatus, string> = {
  pending: "A lanchonete recebeu seu pedido e vai confirmá-lo em instantes.",
  confirmed: "Seu pedido foi confirmado pela lanchonete.",
  preparing: "Seu pedido está sendo preparado.",
  ready: "Seu pedido está pronto.",
  out_for_delivery: "Seu pedido está a caminho.",
  completed: "Pedido concluído. Obrigado!",
  cancelled: "Este pedido foi cancelado. Fale com a lanchonete se tiver dúvidas.",
};
const FINAL: OrderStatus[] = ["completed", "cancelled"];
const POLL_MS = 15_000;

/** Etapas exibidas na linha do tempo, conforme a modalidade (retirada ou entrega). */
function stepsFor(type?: Order["fulfillmentType"]): OrderStatus[] {
  return type === "delivery"
    ? ["pending", "confirmed", "preparing", "ready", "out_for_delivery", "completed"]
    : ["pending", "confirmed", "preparing", "ready", "completed"];
}

/** /pedido — busca por código */
export function OrderLookup() {
  useDocumentTitle("Acompanhar pedido");
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string>();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const value = code.trim();
    if (!value) return setError("Informe o código do pedido.");
    navigate(`/pedido/${encodeURIComponent(value)}`);
  };

  return (
    <div className="container page page--narrow">
      <h1 className="h1">Acompanhar pedido</h1>
      <form className="form" onSubmit={submit} noValidate>
        <Field label="Código do pedido" value={code} onChange={(e) => { setCode(e.target.value); setError(undefined); }} error={error} hint="O código aparece na tela de confirmação do pedido." />
        <div className="form__actions"><Button type="submit">Consultar status</Button></div>
      </form>
    </div>
  );
}

/** /pedido/:id — status com atualização automática */
export function OrderStatusPage() {
  const { id = "" } = useParams();
  const { state } = useLocation() as { state: { justCreated?: boolean } | null };
  useDocumentTitle(`Pedido ${id}`);

  const { data, error, loading, reload } = useAsync((s) => getOrderStatus(id, s), [id]);
  const [live, setLive] = useState<Order | null>(null);
  const [pollFailed, setPollFailed] = useState(false);
  const current = live ?? data;
  const timer = useRef<number>();

  useEffect(() => {
    setLive(null);
  }, [id]);

  useEffect(() => {
    if (!data || FINAL.includes((live ?? data).status)) return;
    const controller = new AbortController();
    timer.current = window.setInterval(async () => {
      try {
        const next = await getOrderStatus(id, controller.signal);
        setLive(next);
        setPollFailed(false);
        if (FINAL.includes(next.status)) window.clearInterval(timer.current);
      } catch (e) {
        if (!isAbort(e)) setPollFailed(true);
      }
    }, POLL_MS);
    return () => {
      controller.abort();
      window.clearInterval(timer.current);
    };
  }, [id, data, live]);

  if (loading) return <div className="container page"><Loading label="Buscando pedido…" /></div>;
  if (error || !current)
    return (
      <div className="container page">
        <h1 className="h1">Pedido {id}</h1>
        <ErrorState error={error ?? new Error("Pedido não encontrado")} onRetry={reload} title="Não foi possível consultar o pedido" />
        <ButtonLink to="/pedido" variant="ghost">Buscar outro código</ButtonLink>
      </div>
    );

  const steps = stepsFor(current.fulfillmentType);
  const idx = steps.indexOf(current.status);
  const cancelled = current.status === "cancelled";

  return (
    <div className="container page page--narrow">
      {state?.justCreated && (
        <p className="notice notice--ok" role="status">Pedido enviado. Guarde o código para acompanhar.</p>
      )}
      <h1 className="h1">{LABELS[current.status]}</h1>
      <p className="page-head__lead">{HELP[current.status]}</p>

      <section className="ticket" aria-label="Detalhes do pedido">
        <dl className="review__list">
          <div><dt>Código</dt><dd><strong>{current.id}</strong></dd></div>
          <div><dt>Total</dt><dd>{formatPrice(current.total)}</dd></div>
          {current.estimatedMinutes != null && !FINAL.includes(current.status) && (
            <div><dt>Previsão</dt><dd>cerca de {current.estimatedMinutes} min</dd></div>
          )}
        </dl>
        {!cancelled && (
          <ol className="timeline" aria-label="Andamento do pedido">
            {steps.map((s, i) => (
              <li key={s} className={i < idx ? "is-done" : i === idx ? "is-current" : ""} aria-current={i === idx ? "step" : undefined}>
                {LABELS[s]}
              </li>
            ))}
          </ol>
        )}
      </section>
      {pollFailed && <p className="notice" role="status">Não conseguimos atualizar o status agora. Tentaremos de novo.</p>}
      <div className="form__actions">
        <Button variant="dark" onClick={reload}>Atualizar agora</Button>
        <ButtonLink to="/cardapio" variant="ghost">Voltar ao cardápio</ButtonLink>
      </div>
    </div>
  );
}
