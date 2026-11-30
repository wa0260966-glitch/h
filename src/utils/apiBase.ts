export const DEFAULT_WORKER_API_BASE = '';
export const SUGGESTED_WORKER_API_BASE = 'https://ero.h4534470.workers.dev';

export function normalizeApiBase(raw: string): string {
  const trimmed = raw.trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return '';
}

export function buildApiUrl(path: string, apiBase: string = DEFAULT_WORKER_API_BASE): string {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const base = normalizeApiBase(apiBase);
  return base ? `${base}${cleanPath}` : cleanPath;
}
