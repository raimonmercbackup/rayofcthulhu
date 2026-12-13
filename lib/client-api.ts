export async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });
  const body = await response.text();
  let payload: unknown;

  try {
    payload = JSON.parse(body);
  } catch {
    if (!response.ok) {
      throw new Error(`El servidor respondió con un error (${response.status}).`);
    }
    throw new Error("El servidor devolvió una respuesta vacía o no válida.");
  }

  if (!response.ok) {
    const message =
      typeof payload === "object" &&
      payload !== null &&
      "error" in payload &&
      typeof payload.error === "string"
        ? payload.error
        : `No se pudo completar la solicitud (${response.status}).`;
    throw new Error(message);
  }

  return payload as T;
}

export function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Ha ocurrido un error inesperado.";
}
