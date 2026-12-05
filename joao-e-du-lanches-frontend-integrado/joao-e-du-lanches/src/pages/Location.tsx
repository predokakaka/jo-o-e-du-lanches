import { ButtonLink } from "../components/Button";
import { ContactLinks } from "../components/ContactLinks";
import { IconClock, IconPin } from "../components/Icons";
import { OpeningHours } from "../components/OpeningHours";
import { useEstablishment } from "../context/EstablishmentContext";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { mapsEmbedUrl, mapsSearchUrl } from "../utils/format";

export default function Location() {
  useDocumentTitle("Localização");
  const { info } = useEstablishment();
  // Sem endereço cadastrado, a busca usa nome e cidade. Cadastre o endereço em src/config/site.ts.
  const query = info.address ?? `${info.name}, ${info.city.replace("–", ",")}`;

  return (
    <>
      <section className="page-head">
        <div className="container"><h1 className="h1">Localização</h1></div>
      </section>
      <div className="container page">
        <div className="location">
          <div className="location__info">
            <h2 className="h2 h2--sm"><IconPin width={22} height={22} /> Endereço</h2>
            <p className="prose">{info.address ?? `${info.city}. O endereço completo será divulgado em breve.`}</p>
            <ButtonLink href={info.mapsUrl ?? mapsSearchUrl(query)} variant="dark">Abrir no Google Maps</ButtonLink>

            <h2 className="h2 h2--sm"><IconClock width={22} height={22} /> Horários de funcionamento</h2>
            <OpeningHours />

            <h2 className="h2 h2--sm">Contato</h2>
            <ContactLinks />
          </div>
          <div className="location__map">
            <iframe title={`Mapa: ${info.name}`} src={mapsEmbedUrl(query)} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
            {!info.address && <p className="field__hint">O mapa busca pelo nome e cidade até o endereço ser cadastrado.</p>}
          </div>
        </div>
      </div>
    </>
  );
}
