import { createContext, useContext, useMemo, type ReactNode } from "react";
import { siteDefaults } from "../config/site";
import { useAsync } from "../hooks/useAsync";
import { getEstablishment } from "../services";
import type { Establishment } from "../types";

interface EstablishmentValue {
  info: Establishment;
  loading: boolean;
}

const Ctx = createContext<EstablishmentValue | null>(null);

/** Valores da API (quando preenchidos) têm prioridade sobre src/config/site.ts. */
function merge(base: Establishment, remote: Partial<Establishment> | null): Establishment {
  if (!remote) return base;
  const out: Record<string, unknown> = { ...base };
  for (const [key, value] of Object.entries(remote)) {
    const empty = value === null || value === undefined || value === "" || (Array.isArray(value) && value.length === 0);
    if (!empty) out[key] = value;
  }
  return out as unknown as Establishment;
}

export function EstablishmentProvider({ children }: { children: ReactNode }) {
  const { data, loading } = useAsync((signal) => getEstablishment(signal), []);
  const value = useMemo(() => ({ info: merge(siteDefaults, data), loading }), [data, loading]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useEstablishment(): EstablishmentValue {
  const v = useContext(Ctx);
  if (!v) throw new Error("useEstablishment fora do EstablishmentProvider");
  return v;
}
