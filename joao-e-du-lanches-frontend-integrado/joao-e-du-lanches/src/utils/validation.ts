import type { FulfillmentType } from "../types";
import { digitsOnly } from "./format";

export interface CheckoutForm {
  name: string;
  phone: string;
  fulfillment: FulfillmentType;
  street: string;
  number: string;
  neighborhood: string;
  complement: string;
  reference: string;
  paymentMethod: string;
}

export type FormErrors = Partial<Record<keyof CheckoutForm, string>>;

export function validateCheckout(form: CheckoutForm): FormErrors {
  const e: FormErrors = {};
  if (form.name.trim().length < 3) e.name = "Informe seu nome completo.";
  const phone = digitsOnly(form.phone);
  if (phone.length < 10 || phone.length > 11) e.phone = "Informe o telefone com DDD. Ex.: (18) 99999-9999.";
  else if (phone.length === 11 && phone[2] !== "9") e.phone = "Celulares têm 9 dígitos após o DDD.";
  if (!form.paymentMethod) e.paymentMethod = "Escolha a forma de pagamento.";
  if (form.fulfillment === "delivery") {
    if (form.street.trim().length < 3) e.street = "Informe a rua.";
    if (!form.number.trim()) e.number = "Informe o número ou S/N.";
    if (form.neighborhood.trim().length < 2) e.neighborhood = "Informe o bairro.";
  }
  return e;
}

export const NOTES_MAX = 300;
