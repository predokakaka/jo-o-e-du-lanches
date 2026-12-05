import { ButtonLink } from "../components/Button";
import { EmptyState } from "../components/StateViews";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

export default function NotFound() {
  useDocumentTitle("Página não encontrada");
  return (
    <div className="container page">
      <EmptyState title="Página não encontrada" action={<ButtonLink to="/">Ir para o início</ButtonLink>}>
        O endereço que você abriu não existe ou foi movido.
      </EmptyState>
    </div>
  );
}
