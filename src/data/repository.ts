import type { Answer, Attempt, Case, Choice, Reflection } from '@/types/models';

/**
 * Kontrak akses data ThinkTrail.
 *
 * Komponen hanya boleh berbicara dengan repository ini, tidak pernah
 * langsung ke localStorage atau Supabase. Implementasi dummy ada di
 * `src/data/dummy/`; implementasi Supabase ditambahkan di Fase 6 dengan
 * interface yang sama.
 */

export type RepositoryErrorCode =
  | 'storage_unavailable'
  | 'storage_error'
  | 'not_found'
  | 'invalid_reason'
  | 'attempt_completed'
  | 'scene_mismatch'
  | 'already_answered'
  | 'scene_not_found'
  | 'choice_not_found'
  | 'choice_unavailable'
  | 'target_not_found'
  | 'invalid_reflection';

export class RepositoryError extends Error {
  readonly code: RepositoryErrorCode;

  constructor(code: RepositoryErrorCode, message: string) {
    super(message);
    this.name = 'RepositoryError';
    this.code = code;
  }
}

/** Pesan kesalahan yang aman ditampilkan ke pengguna. */
export function getErrorMessage(error: unknown): string {
  if (error instanceof RepositoryError) return error.message;
  return 'Terjadi kendala saat memuat data. Coba lagi beberapa saat.';
}

export interface SubmitAnswerInput {
  attemptId: string;
  sceneId: string;
  choiceId: string;
  reason: string;
}

export interface SubmitAnswerResult {
  attempt: Attempt;
  answer: Answer;
  choice: Choice;
  nextSceneId: string;
  nextKind: 'scene' | 'ending';
}

export interface Repository {
  /** Daftar kasus yang sudah diterbitkan. */
  listCases(): Promise<Case[]>;
  getCaseById(caseId: string): Promise<Case | null>;

  /** Permainan yang sedang berjalan milik pengguna aktif; `null` jika tidak ada. */
  getActiveAttempt(caseId: string): Promise<Attempt | null>;
  /** Permainan terakhir milik pengguna aktif untuk kasus ini (bisa yang sudah selesai). */
  getLatestAttempt(caseId: string): Promise<Attempt | null>;

  /** Membuat permainan baru, atau mengembalikan yang sedang berjalan bila ada. */
  startAttempt(caseId: string): Promise<Attempt>;
  listAnswers(attemptId: string): Promise<Answer[]>;

  /**
   * Mengirim satu pilihan beserta alasannya.
   * Pilihan yang sudah terkirim tidak dapat diubah dalam permainan yang sama.
   */
  submitAnswer(input: SubmitAnswerInput): Promise<SubmitAnswerResult>;

  /** Menyimpan paragraf refleksi akhir setelah kasus selesai. */
  saveReflection(attemptId: string, reflection: Reflection): Promise<Attempt>;
}
