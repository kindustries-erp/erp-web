export interface ApiBaseEnv {
  VITE_API_BASE_URL?: string;
  VITE_API_PORT?: string;
  VITE_HOST?: string;
  [key: string]: unknown;
}

/**
 * Xác định base URL của API từ env:
 * - Ưu tiên `VITE_API_BASE_URL` đầy đủ (hoặc `""` cho same-origin production).
 * - Nếu truyền `VITE_API_PORT` (hoặc `VITE_API_BASE_URL=:port`), tự ghép với `VITE_HOST` / `locationHost`.
 */
export function resolveApiBaseUrl(
  env: ApiBaseEnv,
  fallback = "http://localhost:10000",
  locationHost?: string,
  locationProtocol?: string,
): string {
  const explicit = env.VITE_API_BASE_URL;
  const proto = locationProtocol === "https:" ? "https:" : "http:";
  const host = env.VITE_HOST?.trim() || locationHost || "localhost";

  if (explicit !== undefined && explicit !== "") {
    if (/^:\d+$/.test(explicit.trim())) {
      return `${proto}//${host}:${explicit.trim().slice(1)}`;
    }
    return explicit;
  }

  const port = env.VITE_API_PORT?.trim();
  if (port) {
    return `${proto}//${host}:${port}`;
  }

  return explicit !== undefined ? explicit : fallback;
}
