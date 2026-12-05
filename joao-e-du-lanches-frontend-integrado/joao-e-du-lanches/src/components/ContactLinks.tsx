import { useEstablishment } from "../context/EstablishmentContext";
import { instagramHandle, instagramUrl, whatsappUrl } from "../utils/format";
import { ButtonLink } from "./Button";
import { IconInstagram, IconWhatsapp } from "./Icons";

/** Botões só aparecem quando o dado existe; caso contrário, mostra aviso em texto. */
export function ContactLinks({ light = false }: { light?: boolean }) {
  const { info } = useEstablishment();
  const v = light ? "ghostLight" : "dark";
  return (
    <div className="contact-links">
      {info.whatsapp ? (
        <ButtonLink href={whatsappUrl(info.whatsapp, "Olá! Vim pelo site da João e Du Lanches.")} variant={v}>
          <IconWhatsapp width={18} height={18} /> WhatsApp
        </ButtonLink>
      ) : (
        <p className="muted">WhatsApp: número a divulgar.</p>
      )}
      {info.instagram ? (
        <ButtonLink href={instagramUrl(info.instagram)} variant={v}>
          <IconInstagram width={18} height={18} /> {instagramHandle(info.instagram)}
        </ButtonLink>
      ) : (
        <p className="muted">Instagram: perfil a divulgar.</p>
      )}
    </div>
  );
}
