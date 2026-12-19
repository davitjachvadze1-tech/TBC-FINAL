import { createSeedData } from '../data/seedData';
import { TimetableDataset } from '../types/timetable';

export interface TimetableRepository {
  readonly mode: 'supabase' | 'local';
  loadDataset(): Promise<TimetableDataset>;
  saveDataset(dataset: TimetableDataset): Promise<void>;
  resetDemoData(): Promise<TimetableDataset>;
  subscribe(onUpdate: (dataset: TimetableDataset) => void): () => void;
}

const STORAGE_KEY = 'smart_timetable_dataset_v1';
const CHANNEL_NAME = 'smart_timetable_realtime';

export class LocalTimetableRepository implements TimetableRepository {
  readonly mode = 'local' as const;
  private channel: BroadcastChannel | null = null;

  constructor() {
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      this.channel = new BroadcastChannel(CHANNEL_NAME);
    }
  }

  async loadDataset(): Promise<TimetableDataset> {
    if (typeof window === 'undefined') {
      return createSeedData();
    }
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seeded = createSeedData();
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
        return seeded;
      }
      const parsed = JSON.parse(raw) as TimetableDataset;
      if (!parsed.lessons || !parsed.teachers || !parsed.classes) {
        throw new Error('Invalid local dataset');
      }
      return parsed;
    } catch {
      const seeded = createSeedData();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
  }

  async saveDataset(dataset: TimetableDataset): Promise<void> {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(dataset));
    this.channel?.postMessage({ type: 'DATASET_UPDATED', dataset });
  }

  async resetDemoData(): Promise<TimetableDataset> {
    const seeded = createSeedData();
    await this.saveDataset(seeded);
    return seeded;
  }

  subscribe(onUpdate: (dataset: TimetableDataset) => void): () => void {
    if (typeof window === 'undefined') return () => {};

    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          onUpdate(JSON.parse(e.newValue) as TimetableDataset);
        } catch {
          // ignore malformed external event
        }
      }
    };

    const handleBroadcast = (event: MessageEvent) => {
      if (event.data?.type === 'DATASET_UPDATED' && event.data.dataset) {
        onUpdate(event.data.dataset as TimetableDataset);
      }
    };

    window.addEventListener('storage', handleStorage);
    this.channel?.addEventListener('message', handleBroadcast);

    return () => {
      window.removeEventListener('storage', handleStorage);
      this.channel?.removeEventListener('message', handleBroadcast);
    };
  }
}

/**
 * Supabase REST + Polling adapter used automatically when VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY are configured.
 * Persists normalized JSON state in `timetable_state` table and falls back cleanly to local storage on network failure.
 */
export class SupabaseTimetableRepository implements TimetableRepository {
  readonly mode = 'supabase' as const;
  private localFallback = new LocalTimetableRepository();
  private url: string;
  private anonKey: string;

  constructor(url: string, anonKey: string) {
    this.url = url.replace(/\/$/, '');
    this.anonKey = anonKey;
  }

  async loadDataset(): Promise<TimetableDataset> {
    try {
      const res = await fetch(`${this.url}/rest/v1/timetable_state?id=eq.default&select=payload`, {
        headers: {
          apikey: this.anonKey,
          Authorization: `Bearer ${this.anonKey}`,
        },
      });
      if (!res.ok) throw new Error('Supabase load failed');
      const rows = (await res.json()) as Array<{ payload: TimetableDataset }>;
      if (rows.length > 0 && rows[0].payload) {
        return rows[0].payload;
      }
      const seeded = createSeedData();
      await this.saveDataset(seeded);
      return seeded;
    } catch {
      return this.localFallback.loadDataset();
    }
  }

  async saveDataset(dataset: TimetableDataset): Promise<void> {
    await this.localFallback.saveDataset(dataset);
    try {
      await fetch(`${this.url}/rest/v1/timetable_state`, {
        method: 'POST',
        headers: {
          apikey: this.anonKey,
          Authorization: `Bearer ${this.anonKey}`,
          'Content-Type': 'application/json',
          Prefer: 'resolution=merge-duplicates',
        },
        body: JSON.stringify({ id: 'default', payload: dataset, updated_at: new Date().toISOString() }),
      });
    } catch {
      // keep local copy if offline
    }
  }

  async resetDemoData(): Promise<TimetableDataset> {
    const seeded = createSeedData();
    await this.saveDataset(seeded);
    return seeded;
  }

  subscribe(onUpdate: (dataset: TimetableDataset) => void): () => void {
    const unsubLocal = this.localFallback.subscribe(onUpdate);
    const interval = window.setInterval(async () => {
      try {
        const latest = await this.loadDataset();
        onUpdate(latest);
      } catch {
        // ignore transient polling errors
      }
    }, 8000);
    return () => {
      unsubLocal();
      window.clearInterval(interval);
    };
  }
}

export function createTimetableRepository(): TimetableRepository {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

  if (supabaseUrl && supabaseKey && supabaseUrl.trim() !== '' && supabaseKey.trim() !== '') {
    return new SupabaseTimetableRepository(supabaseUrl, supabaseKey);
  }
  return new LocalTimetableRepository();
}
