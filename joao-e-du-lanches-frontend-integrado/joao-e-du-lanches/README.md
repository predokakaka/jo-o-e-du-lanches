# João e Du Lanches – Front-End

React 18 + TypeScript + Vite + React Router. Sem bibliotecas de UI: CSS próprio, tokens em `src/styles/tokens.css`.

## Rodar
```bash
npm install
cp .env.example .env     # ajuste VITE_API_URL
npm run dev              # http://localhost:5173
npm run build            # typecheck + build em dist/
```
Hospedagem estática precisa redirecionar todas as rotas para `index.html` (SPA).

## O que editar (dados ainda não informados)
`src/config/site.ts`: endereço, horários, WhatsApp, Instagram, texto "sobre", foto do hero, taxa de entrega, pedido mínimo,
formas de pagamento e modalidades (retirada/entrega). Valores `null` aparecem como "a divulgar".
Se `GET /establishment` devolver o campo, o valor da API prevalece.

## Contrato da API (`VITE_API_URL`)
| Método | Rota | Resposta |
|---|---|---|
| GET | `/categories` | `Category[]` (`id, name, slug, order`) |
| GET | `/products` | `Product[]` (`id, categoryId, name, description, price` em reais, `imageUrl, available, featured`) |
| GET | `/establishment` | `Partial<Establishment>` (ver `src/types`) |
| POST | `/orders` | corpo `CreateOrderPayload` → `Order` (`id, status, total, createdAt, fulfillmentType`); erros de campo em `errors` |
| GET | `/orders/:id` | `Order` |

Erros: JSON `{ "message": "...", "errors": { "campo": "mensagem" } }` com 4xx/5xx.
O Front **não envia preços** no pedido: o Back-End deve recalcular o total e validar disponibilidade.
Status: `pending | confirmed | preparing | ready | out_for_delivery | completed | cancelled` (o Back-End usa exatamente estes valores).
Não há credenciais no Front-End; a API pública deve expor só essas rotas. Habilite CORS para o domínio do site, se não usar proxy.

## Estrutura
`services/` (API) · `context/` (catálogo, carrinho, estabelecimento) · `hooks/` · `components/` · `pages/` · `utils/` (formatação e validação) · `types/`.
