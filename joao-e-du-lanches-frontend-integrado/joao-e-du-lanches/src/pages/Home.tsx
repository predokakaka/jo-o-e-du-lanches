import { ButtonLink } from "../components/Button";
import { FoodImage } from "../components/FoodImage";
import { IconPin } from "../components/Icons";
import { ProductGrid } from "../components/ProductGrid";
import { ErrorState, SkeletonGrid } from "../components/StateViews";
import { OpeningHours } from "../components/OpeningHours";
import { useCatalog } from "../context/CatalogContext";
import { useEstablishment } from "../context/EstablishmentContext";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

const steps = [
  { title: "Escolha no cardápio", text: "Adicione os lanches, porções e bebidas ao carrinho." },
  { title: "Revise o pedido", text: "Ajuste as quantidades e escreva observações, se precisar." },
  { title: "Confirme seus dados", text: "Informe nome, telefone e se vai retirar ou receber." },
];

export default function Home() {
  useDocumentTitle(null);
  const { info } = useEstablishment();
  const { products, loading, error, reload } = useCatalog();

  const featured = products.filter((p) => p.featured);
  const highlights = (featured.length ? featured : products.filter((p) => p.available)).slice(0, 4);

  return (
    <>
      <section className="hero">
        <div className="container hero__grid">
          <div className="hero__copy">
            <p className="hero__place"><IconPin width={18} height={18} /> {info.city}</p>
            <h1 className="hero__title">{info.name}</h1>
            <p className="hero__lead">
              {info.tagline ?? "Veja o cardápio, monte seu pedido e acompanhe tudo pelo site."}
            </p>
            <div className="hero__cta">
              <ButtonLink to="/cardapio" variant="yellow" size="lg">Ver cardápio</ButtonLink>
              <ButtonLink to="/carrinho" variant="ghostLight" size="lg">Fazer pedido</ButtonLink>
            </div>
          </div>
          <div className="hero__photo">
            <FoodImage src={info.heroImageUrl} alt="Lanche da João e Du Lanches" priority placeholderLabel="Foto do lanche em breve" />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section__head">
            <h2 className="h2">Destaques</h2>
            <ButtonLink to="/cardapio" variant="ghost">Cardápio completo</ButtonLink>
          </div>
          {loading ? (
            <SkeletonGrid count={4} />
          ) : error ? (
            <ErrorState error={error} onRetry={reload} title="Não foi possível carregar os destaques" />
          ) : highlights.length ? (
            <ProductGrid products={highlights} />
          ) : (
            <p className="muted">O cardápio ainda não tem produtos cadastrados.</p>
          )}
        </div>
      </section>

      <section className="section section--paper2">
        <div className="container intro">
          <div>
            <h2 className="h2">Uma lanchonete de Dracena</h2>
            <p className="prose">
              {info.about?.[0] ?? `A ${info.name} atende em ${info.city}. Pelo site você conhece o cardápio, faz o pedido e acompanha o andamento.`}
            </p>
            <ButtonLink to="/sobre" variant="dark">Conheça a lanchonete</ButtonLink>
          </div>
          <ol className="steps" aria-label="Como pedir">
            {steps.map((s) => (
              <li key={s.title}>
                <strong>{s.title}</strong>
                <span>{s.text}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="band">
        <div className="container band__grid">
          <div>
            <h2 className="h2 h2--light">Onde estamos</h2>
            <p className="band__addr">{info.address ?? `${info.city}. Endereço completo a divulgar.`}</p>
            <ButtonLink to="/localizacao" variant="yellow">Ver mapa e horários</ButtonLink>
          </div>
          <div className="band__hours"><OpeningHours /></div>
        </div>
      </section>
    </>
  );
}
