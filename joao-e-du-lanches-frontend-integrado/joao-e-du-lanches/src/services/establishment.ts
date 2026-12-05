import type { Establishment } from "../types";
import { request } from "./http";

export const getEstablishment = (signal?: AbortSignal) =>
  request<Partial<Establishment>>("/establishment", { signal });
