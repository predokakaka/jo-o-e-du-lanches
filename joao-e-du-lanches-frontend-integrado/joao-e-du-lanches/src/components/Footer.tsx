import { Link } from "react-router-dom";
import { useEstablishment } from "../context/EstablishmentContext";
import { ContactLinks } from "./ContactLinks";
import { Logo } from "./Logo";
import { OpeningHours } from "./OpeningHours";

export function Footer() {
  const { info } = useEstablishment();
  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div>
          <Logo />
          <p className="footer__city">{info.name}<br />{info.address ?? info.city}</p>
        </div>
        <div>
          <h2 className="footer__h">Horários</h2>
          <OpeningHours />
        </div>
        <div>
          <h2 className="footer__h">Fale com a gente</h2>
          <ContactLinks light />
          <p className="footer__links"><Link to="/cardapio">Cardápio</Link> <Link to="/carrinho">Carrinho</Link> <Link to="/localizacao">Como chegar</Link></p>
        </div>
      </div>
      <div className="container footer__legal">© {new Date().getFullYear()} {info.name}. Todos os direitos reservados.</div>
    </footer>
  );
}
