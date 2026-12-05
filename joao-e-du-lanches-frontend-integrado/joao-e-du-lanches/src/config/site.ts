import type { Establishment } from "../types";

/**
 * DADOS EDITÁVEIS DO ESTABELECIMENTO
 * ---------------------------------
 * Valores `null` ainda não foram informados pela lanchonete e aparecem no site
 * como "a divulgar". Preencha aqui OU deixe o Back-End devolver os valores em
 * GET /establishment (o que vier da API tem prioridade sobre este arquivo).
 *
 * - whatsapp: somente dígitos com DDI e DDD. Ex.: "5518999999999"
 * - instagram: usuário sem @ (ex.: "usuario") ou URL completa
 * - address: endereço completo. Ex.: "Rua X, 123 – Centro, Dracena – SP"
 * - openingHours: lista de { days, hours }
 * - heroImageUrl: foto do lanche da seção principal (arquivo em /public ou URL)
 */
export const siteDefaults: Establishment = {
  name: "João e Du Lanches",
  city: "Dracena – SP",
  tagline: null,
  about: null,
  heroImageUrl: null,
  address: null,
  mapsUrl: null,
  whatsapp: null,
  instagram: null,
  openingHours: null,
  deliveryFee: null,
  minOrder: null,
  // Formas de pagamento oferecidas no pedido. Ajuste conforme a lanchonete.
  paymentMethods: ["Dinheiro", "Pix", "Cartão na entrega/retirada"],
  // Modalidades oferecidas. Desative a que a lanchonete não atender.
  fulfillment: { pickup: true, delivery: true },
  acceptingOrders: true,
};
