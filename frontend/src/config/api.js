const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();
const apiUrl =
  configuredApiUrl ||
  (import.meta.env.DEV ? "http://localhost:8000/api" : "");

if (!apiUrl) {
  throw new Error("VITE_API_URL must be configured for the production frontend");
}

const normalizedApiUrl = apiUrl.replace(/\/+$/, "");

export const API_BASE_URL = /\/api$/i.test(normalizedApiUrl)
  ? normalizedApiUrl
  : `${normalizedApiUrl}/api`;
