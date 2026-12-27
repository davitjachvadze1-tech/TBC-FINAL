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

export interface ApiFetchOptions extends RequestInit {
  timeoutMs?: number;
  retries?: number;
}

const RETRYABLE_GATEWAY_STATUSES = new Set([502, 503, 504]);

function waitMs(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

export async function apiFetch<T = unknown>(
  url: string,
  options: ApiFetchOptions = {},
): Promise<{ ok: boolean; status: number; data?: T; error?: string; pending?: boolean }> {
  const { timeoutMs = 25000, retries = 0, signal: externalSignal, headers, ...rest } = options;
  const targetUrl = buildApiUrl(url);

  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);

    try {
      const res = await fetch(targetUrl, {
        ...rest,
        signal: externalSignal ?? controller.signal,
        headers: getAuthHeaders(headers),
      });

      if (RETRYABLE_GATEWAY_STATUSES.has(res.status) && attempt < retries) {
        window.clearTimeout(timeoutId);
        await waitMs(1200 * (attempt + 1));
        continue;
      }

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
      if (!isTimeout && !externalSignal?.aborted && attempt < retries) {
        window.clearTimeout(timeoutId);
        await waitMs(1000 * (attempt + 1));
        continue;
      }
      return {
        ok: false,
        status: 0,
        error: isTimeout
          ? 'სერვერის პასუხი დაგვიანდა. გთხოვთ სცადოთ თავიდან რამდენიმე წამში.'
          : 'სერვერთან დაკავშირება ვერ მოხერხდა.',
      };
    } finally {
      window.clearTimeout(timeoutId);
    }
  }

  return {
    ok: false,
    status: 0,
    error: 'სერვერთან დაკავშირება ვერ მოხერხდა.',
  };
}

let warmupPromise: Promise<void> | null = null;

// Silently wakes cold-sleeping backend containers (e.g. Render) on page open
export function warmupBackend(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (!warmupPromise) {
    warmupPromise = apiFetch('/api/health', { timeoutMs: 45000, retries: 1 })
      .then(() => undefined)
      .catch(() => {
        warmupPromise = null;
      });
  }
  return warmupPromise;
}
