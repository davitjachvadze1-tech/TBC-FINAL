// Holds the active JWT strictly in JS memory (never localStorage/sessionStorage)
let inMemoryToken: string | null = null;

export function setAuthToken(token: string | null): void {
  inMemoryToken = token;
}

export function getAuthToken(): string | null {
  return inMemoryToken;
}

export function getAuthHeaders(extra?: HeadersInit): HeadersInit {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (extra && typeof extra === 'object' && !Array.isArray(extra)) {
    Object.assign(headers, extra);
  }
  if (inMemoryToken) {
    headers.Authorization = `Bearer ${inMemoryToken}`;
  }
  return headers;
}

// Optional external API base URL (e.g. Render URL when frontend is hosted on Vercel)
const API_BASE = (import.meta.env.VITE_API_URL ?? '').trim().replace(/\/+$/, '');

export function buildApiUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return API_BASE ? `${API_BASE}${normalizedPath}` : normalizedPath;
}

export async function apiFetch<T = unknown>(
  url: string,
  options: RequestInit = {},
): Promise<{ ok: boolean; status: number; data?: T; error?: string; pending?: boolean }> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetch(buildApiUrl(url), {
      ...options,
      signal: options.signal ?? controller.signal,
      headers: getAuthHeaders(options.headers),
    });
    const text = await res.text();
    let json: Record<string, unknown> | null = null;
    if (text) {
      try {
        const parsed: unknown = JSON.parse(text);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          json = parsed as Record<string, unknown>;
        }
      } catch {
        json = null;
      }
    }
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        error: json && typeof json.error === 'string' ? json.error : 'მოთხოვნა ვერ შესრულდა.',
        pending: Boolean(json?.pending),
      };
    }
    if (text && json === null) {
      return {
        ok: false,
        status: res.status,
        error: 'სერვერიდან მოულოდნელი პასუხი დაბრუნდა. სცადეთ მოგვიანებით.',
      };
    }
    return {
      ok: true,
      status: res.status,
      data: (json ?? {}) as T,
    };
  } catch (err) {
    const isTimeout = err instanceof DOMException && err.name === 'AbortError';
    return {
      ok: false,
      status: 0,
      error: isTimeout
        ? 'სერვერის პასუხი დაგვიანდა. შეამოწმეთ ინტერნეტი და სცადეთ თავიდან.'
        : 'სერვერთან დაკავშირება ვერ მოხერხდა.',
    };
  } finally {
    window.clearTimeout(timeoutId);
  }
}
