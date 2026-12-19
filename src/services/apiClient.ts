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

export async function apiFetch<T = unknown>(
  url: string,
  options: RequestInit = {},
): Promise<{ ok: boolean; status: number; data?: T; error?: string; pending?: boolean }> {
  try {
    const res = await fetch(url, {
      ...options,
      headers: getAuthHeaders(options.headers),
    });
    const text = await res.text();
    let json: Record<string, unknown> = {};
    if (text) {
      try {
        json = JSON.parse(text) as Record<string, unknown>;
      } catch {
        json = {};
      }
    }
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        error: typeof json.error === 'string' ? json.error : 'მოთხოვნა ვერ შესრულდა.',
        pending: Boolean(json.pending),
      };
    }
    return {
      ok: true,
      status: res.status,
      data: json as T,
    };
  } catch {
    return {
      ok: false,
      status: 0,
      error: 'სერვერთან დაკავშირება ვერ მოხერხდა.',
    };
  }
}
