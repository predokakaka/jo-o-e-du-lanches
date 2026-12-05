const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export const toCents = (value: number): number => Math.round(value * 100);
export const formatBRL = (cents: number): string => brl.format(cents / 100);
export const formatPrice = (value: number): string => formatBRL(toCents(value));

export function digitsOnly(value: string): string {
  return value.replace(/\D/g, "");
}

export function formatPhone(value: string): string {
  const d = digitsOnly(value).slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export function whatsappUrl(number: string, text?: string): string {
  const base = `https://wa.me/${digitsOnly(number)}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

export function instagramUrl(value: string): string {
  return /^https?:\/\//i.test(value) ? value : `https://www.instagram.com/${value.replace(/^@/, "")}`;
}

export function instagramHandle(value: string): string {
  const m = value.match(/instagram\.com\/([^/?#]+)/i);
  return `@${(m ? m[1] : value).replace(/^@/, "")}`;
}

export function mapsSearchUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function mapsEmbedUrl(query: string): string {
  return `https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`;
}

export function slugify(value: string): string {
  return value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
