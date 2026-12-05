import { useEffect } from "react";

export function useDocumentTitle(title: string | null): void {
  useEffect(() => {
    document.title = title ? `${title} – João e Du Lanches` : "João e Du Lanches – Dracena, SP";
  }, [title]);
}
