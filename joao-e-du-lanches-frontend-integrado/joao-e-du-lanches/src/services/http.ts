/**
 * Cliente HTTP único do Front-End. Nenhuma credencial é enviada ou guardada aqui:
 * a API pública deve expor apenas leitura de catálogo e criação/consulta de pedidos.
 */
const BASE_URL = (import.meta.env.VITE_API_URL ?? "/api").replace(/\/$/, "");
const DEFAULT_TIMEOUT_MS = 12_000;

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly fieldErrors?: Record<string, string>,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  signal?: AbortSignal;
  timeoutMs?: number;
}

export function isAbort(error: unknown): boolean {
  return error instanceof DOMException && error.name === "AbortError";
}

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, options.timeoutMs ?? DEFAULT_TIMEOUT_MS);
  options.signal?.addEventListener("abort", () => controller.abort(), { once: true });

  try {
    const response = await fetch(`${BASE_URL}${path}`, {
      method: options.method ?? "GET",
      headers: {
        Accept: "application/json",
        ...(options.body !== undefined ? { "Content-Type": "application/json" } : {}),
      },
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    });

    if (!response.ok) {
      let message = defaultMessage(response.status);
      let fieldErrors: Record<string, string> | undefined;
      try {
        const data = (await response.json()) as { message?: string; errors?: Record<string, string> };
        if (data.message) message = data.message;
        fieldErrors = data.errors;
      } catch {
        /* corpo sem JSON: mantém a mensagem padrão */
      }
      throw new ApiError(message, response.status, fieldErrors);
    }

    if (response.status === 204) return undefined as T;
    try {
      return (await response.json()) as T;
    } catch {
      throw new ApiError("O servidor enviou uma resposta inválida.", response.status);
    }
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (options.signal?.aborted) throw new DOMException("Aborted", "AbortError");
    if (timedOut) throw new ApiError("O servidor demorou para responder. Tente novamente.", 0);
    throw new ApiError("Não foi possível conectar ao servidor. Verifique sua internet e tente novamente.", 0);
  } finally {
    clearTimeout(timer);
  }
}

function defaultMessage(status: number): string {
  if (status === 404) return "Não encontramos o que você procurou.";
  if (status === 422 || status === 400) return "Alguns dados do pedido precisam de ajuste.";
  if (status >= 500) return "O servidor está com problemas no momento. Tente novamente em instantes.";
  return "Não foi possível concluir a solicitação.";
}
