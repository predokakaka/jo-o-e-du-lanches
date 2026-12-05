/** Contrato de dados esperado da API REST. Preços em reais (number, ex.: 25.9). */

export interface Category {
  id: string;
  name: string;
  slug: string;
  /** Ordem de exibição (menor primeiro). */
  order?: number;
}

export interface Product {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  imageUrl?: string | null;
  available: boolean;
  featured?: boolean;
}

export interface OpeningHour {
  /** Ex.: "Segunda a sexta" */
  days: string;
  /** Ex.: "18h às 23h" ou "Fechado" */
  hours: string;
}

export interface Establishment {
  name: string;
  city: string;
  tagline?: string | null;
  about?: string[] | null;
  heroImageUrl?: string | null;
  address?: string | null;
  mapsUrl?: string | null;
  whatsapp?: string | null;
  instagram?: string | null;
  openingHours?: OpeningHour[] | null;
  deliveryFee?: number | null;
  minOrder?: number | null;
  paymentMethods?: string[] | null;
  fulfillment?: { pickup: boolean; delivery: boolean } | null;
  acceptingOrders?: boolean | null;
}

export type FulfillmentType = "pickup" | "delivery";

export interface DeliveryAddress {
  street: string;
  number: string;
  neighborhood: string;
  complement?: string;
  reference?: string;
}

export interface OrderItemInput {
  productId: string;
  quantity: number;
}

/** Corpo enviado em POST /orders. Não inclui preços: o Back-End calcula o total. */
export interface CreateOrderPayload {
  customer: { name: string; phone: string };
  fulfillment: { type: FulfillmentType; address?: DeliveryAddress };
  paymentMethod: string;
  notes?: string;
  items: OrderItemInput[];
}

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "ready"
  | "out_for_delivery"
  | "completed"
  | "cancelled";

export interface Order {
  id: string;
  status: OrderStatus;
  total: number;
  createdAt: string;
  fulfillmentType?: FulfillmentType;
  estimatedMinutes?: number | null;
}

export interface CartLine {
  productId: string;
  name: string;
  price: number;
  imageUrl?: string | null;
  quantity: number;
}
