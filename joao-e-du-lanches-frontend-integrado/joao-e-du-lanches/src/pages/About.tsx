import { ButtonLink } from "../components/Button";
import { ContactLinks } from "../components/ContactLinks";
import { useEstablishment } from "../context/EstablishmentContext";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

export default function About() {
  useDocumentTitle("Sobre");
  const { info } = useEstablishment();
  const paragraphs = info.about?.length
    ? info.about
    : [
        `A ${info.name} é uma lanchonete em ${info.city}.`,
        "Neste site você conhece o cardápio, monta o pedido e acompanha o andamento sem precisar ligar.",
      ];

  return (
    <>
      <section className="page-head">
        <div className="container">
          <h1 className="h1">Sobre a lanchonete</h1>
        </div>
      </section>
      <div className="container page page--narrow">
        {paragraphs.map((p) => <p key={p} className="prose prose--lg">{p}</p>)}
        <div className="form__actions">
          <ButtonLink to="/cardapio" size="lg">Ver cardápio</ButtonLink>
          <ButtonLink to="/localizacao" variant="ghost">Como chegar</ButtonLink>
        </div>
        <h2 className="h2 h2--sm">Fale com a gente</h2>
        <ContactLinks />
      </div>
    </>
  );
}
