import { RepositoryError } from '@/data/repository';
import type { Answer, Attempt } from '@/types/models';

/** Satu kunci localStorage menampung seluruh data dummy agar mudah diperiksa. */
export const DUMMY_STORAGE_KEY = 'thinktrail:dummy:v1';

export interface DummyDatabase {
  attempts: Attempt[];
  answers: Answer[];
}

function emptyDatabase(): DummyDatabase {
  return { attempts: [], answers: [] };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function loadDatabase(storage: Storage): DummyDatabase {
  let raw: string | null;

  try {
    raw = storage.getItem(DUMMY_STORAGE_KEY);
  } catch {
    throw new RepositoryError(
      'storage_unavailable',
      'Penyimpanan lokal tidak dapat diakses. Periksa pengaturan peramban lalu coba lagi.',
    );
  }

  if (raw === null) return emptyDatabase();

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new RepositoryError(
      'storage_error',
      'Data permainan di perangkat ini rusak dan tidak dapat dibaca.',
    );
  }

  if (
    !isRecord(parsed) ||
    !Array.isArray(parsed.attempts) ||
    !Array.isArray(parsed.answers)
  ) {
    throw new RepositoryError(
      'storage_error',
      'Format data permainan di perangkat ini tidak dikenali.',
    );
  }

  return {
    attempts: parsed.attempts as Attempt[],
    answers: parsed.answers as Answer[],
  };
}

export function saveDatabase(storage: Storage, database: DummyDatabase): void {
  try {
    storage.setItem(DUMMY_STORAGE_KEY, JSON.stringify(database));
  } catch {
    throw new RepositoryError(
      'storage_error',
      'Progres tidak dapat disimpan di perangkat ini. Pastikan penyimpanan situs tidak diblokir.',
    );
  }
}
