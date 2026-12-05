import type { ReactNode } from "react";
import { ApiError } from "../services/http";
import { Button } from "./Button";

export function Loading({ label = "Carregando…" }: { label?: string }) {
  return (
    <div className="state" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <p>{label}</p>
    </div>
  );
}

export function ErrorState({ error, onRetry, title = "Não foi possível carregar" }: { error: Error; onRetry?: () => void; title?: string }) {
  const message = error instanceof ApiError ? error.message : "Ocorreu um erro inesperado. Tente novamente.";
  return (
    <div className="state state--error" role="alert">
      <h3>{title}</h3>
      <p>{message}</p>
      {onRetry && <Button variant="dark" onClick={onRetry}>Tentar de novo</Button>}
    </div>
  );
}

export function EmptyState({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="state">
      <h3>{title}</h3>
      {children && <p>{children}</p>}
      {action}
    </div>
  );
}

export function SkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="product-grid" aria-busy="true" aria-label="Carregando produtos">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="skeleton">
          <div className="skeleton__img" />
          <div className="skeleton__line" />
          <div className="skeleton__line skeleton__line--short" />
        </div>
      ))}
    </div>
  );
}
