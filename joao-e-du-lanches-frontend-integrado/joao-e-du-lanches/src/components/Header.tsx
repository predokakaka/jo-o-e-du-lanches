import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { IconBag, IconClose, IconMenu } from "./Icons";
import { Logo } from "./Logo";

const links = [
  { to: "/", label: "Início", end: true },
  { to: "/cardapio", label: "Cardápio" },
  { to: "/sobre", label: "Sobre" },
  { to: "/localizacao", label: "Localização" },
  { to: "/pedido", label: "Acompanhar pedido", end: true },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const { count } = useCart();
  const { pathname } = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="header">
      <div className="container header__bar">
        <Logo />
        <nav id="main-nav" className={`nav ${open ? "is-open" : ""}`} aria-label="Principal">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => `nav__link ${isActive ? "is-active" : ""}`}>
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="header__actions">
          {pathname !== "/" && (
            <NavLink to="/" className="home-link" aria-label="Voltar ao início">
              Início
            </NavLink>
          )}
          <NavLink to="/admin" className="admin-link">
            Admin
          </NavLink>
          <NavLink to="/carrinho" className="cart-link" aria-label={`Carrinho, ${count} ${count === 1 ? "item" : "itens"}`}>
            <IconBag width={22} height={22} />
            <span className="cart-link__text">Carrinho</span>
            {count > 0 && <span className="cart-link__count">{count}</span>}
          </NavLink>
          <button
            type="button"
            className="menu-toggle"
            aria-expanded={open}
            aria-controls="main-nav"
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <IconClose /> : <IconMenu />}
          </button>
        </div>
      </div>
    </header>
  );
}
