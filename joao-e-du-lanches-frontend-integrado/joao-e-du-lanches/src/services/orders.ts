import type { CreateOrderPayload, Order } from "../types";
import { request } from "./http";

export const createOrder = (payload: CreateOrderPayload, signal?: AbortSignal) =>
  request<Order>("/orders", { method: "POST", body: payload, signal, timeoutMs: 20_000 });

export const getOrderStatus = (id: string, signal?: AbortSignal) =>
  request<Order>(`/orders/${encodeURIComponent(id)}`, { signal });
