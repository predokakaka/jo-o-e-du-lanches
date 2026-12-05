import { Link } from "react-router-dom";

export function Logo() {
  return (
    <Link to="/" className="logo" aria-label="João e Du Lanches, ir para o início">
      <span className="logo__mark" aria-hidden="true">
        <span>JD</span>
      </span>
      <span className="logo__text" aria-hidden="true">
        <span className="logo__name">João <em>e</em> Du</span>
        <span className="logo__sub">Lanches</span>
      </span>
    </Link>
  );
}
