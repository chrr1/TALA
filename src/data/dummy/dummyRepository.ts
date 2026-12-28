import { CASES, getCaseById } from '@/content/cases';
import {
  RepositoryError,
  type Repository,
  type SubmitAnswerInput,
  type SubmitAnswerResult,
} from '@/data/repository';
import { loadDatabase, saveDatabase, type DummyDatabase } from '@/data/dummy/storage';
import { validateReason } from '@/engine/reason';
import { resolveChoice, type ChoiceErrorCode } from '@/engine/storyEngine';
import type { Answer, Attempt, Reflection } from '@/types/models';

/**
 * Id siswa sementara sebelum login dummy Fase 4 tersedia.
 * Semua pengerjaan di peramban ini disimpan atas nama siswa demo.
 */
const CURRENT_STUDENT_ID = 'siswa-demo';

export interface DummyRepositoryOptions {
  /** Untuk test; di peramban default-nya `window.localStorage`. */
  storage?: Storage;
  now?: () => Date;
  generateId?: () => string;
}

function resolveBrowserStorage(): Storage {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    // Akses localStorage bisa melempar galat di sebagian mode privat.
  }
  throw new RepositoryError(
    'storage_unavailable',
    'Penyimpanan lokal tidak tersedia di peramban ini.',
  );
}

function defaultGenerateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

const ENGINE_ERROR_MESSAGES: Record<ChoiceErrorCode, string> = {
  scene_not_found: 'Adegan tidak ditemukan.',
  choice_not_found: 'Pilihan tidak ditemukan pada adegan ini.',
  choice_unavailable: 'Pilihan ini sedang tidak tersedia.',
  target_not_found: 'Tujuan pilihan tidak ditemukan.',
};

function findActiveAttempt(database: DummyDatabase, caseId: string): Attempt | null {
  const active = database.attempts
    .filter(
      (attempt) =>
        attempt.studentId === CURRENT_STUDENT_ID &&
        attempt.caseId === caseId &&
        attempt.status === 'in_progress',
    )
    .sort((a, b) => b.attemptNumber - a.attemptNumber);

  return active[0] ?? null;
}

function findLatestAttempt(database: DummyDatabase, caseId: string): Attempt | null {
  const attempts = database.attempts
    .filter(
      (attempt) => attempt.studentId === CURRENT_STUDENT_ID && attempt.caseId === caseId,
    )
    .sort((a, b) => b.attemptNumber - a.attemptNumber);

  return attempts[0] ?? null;
}

export function createDummyRepository(options: DummyRepositoryOptions = {}): Repository {
  const now = options.now ?? (() => new Date());
  const generateId = options.generateId ?? defaultGenerateId;

  const getStorage = (): Storage => options.storage ?? resolveBrowserStorage();
  const read = (): DummyDatabase => loadDatabase(getStorage());
  const write = (database: DummyDatabase): void => saveDatabase(getStorage(), database);
  const timestamp = (): string => now().toISOString();

  return {
    async listCases() {
      return CASES.filter((storyCase) => storyCase.status === 'published');
    },

    async getCaseById(caseId) {
      const found = getCaseById(caseId);
      return found && found.status === 'published' ? found : null;
    },

    async getActiveAttempt(caseId) {
      return findActiveAttempt(read(), caseId);
    },

    async getLatestAttempt(caseId) {
      return findLatestAttempt(read(), caseId);
    },

    async startAttempt(caseId) {
      const database = read();

      const storyCase = getCaseById(caseId);
      if (!storyCase || storyCase.status !== 'published') {
        throw new RepositoryError('not_found', 'Kasus tidak ditemukan.');
      }

      // Idempoten: refresh tidak boleh membuat permainan ganda.
      const active = findActiveAttempt(database, caseId);
      if (active) return active;

      const previousAttempts = database.attempts.filter(
        (attempt) =>
          attempt.studentId === CURRENT_STUDENT_ID && attempt.caseId === caseId,
      );
      const attemptNumber =
        previousAttempts.reduce((highest, attempt) => Math.max(highest, attempt.attemptNumber), 0) +
        1;

      const attempt: Attempt = {
        id: generateId(),
        assignmentId: null,
        caseId,
        studentId: CURRENT_STUDENT_ID,
        attemptNumber,
        status: 'in_progress',
        flags: {},
        currentSceneId: storyCase.startSceneId,
        endingId: null,
        reflection: null,
        startedAt: timestamp(),
        completedAt: null,
      };

      database.attempts.push(attempt);
      write(database);
      return attempt;
    },

    async listAnswers(attemptId) {
      return read()
        .answers.filter((answer) => answer.attemptId === attemptId)
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    },

    async submitAnswer(input: SubmitAnswerInput): Promise<SubmitAnswerResult> {
      const database = read();
      const attemptIndex = database.attempts.findIndex(
        (item) => item.id === input.attemptId && item.studentId === CURRENT_STUDENT_ID,
      );

      if (attemptIndex === -1) {
        throw new RepositoryError('not_found', 'Pengerjaan tidak ditemukan.');
      }

      const attempt = database.attempts[attemptIndex];
      if (attempt.status !== 'in_progress') {
        throw new RepositoryError(
          'attempt_completed',
          'Permainan ini sudah selesai. Mulai permainan baru untuk bermain lagi.',
        );
      }

      if (attempt.currentSceneId !== input.sceneId) {
        throw new RepositoryError(
          'scene_mismatch',
          'Adegan yang dikirim tidak sesuai dengan posisi ceritamu saat ini. Muat ulang progres untuk melanjutkan.',
        );
      }

      const alreadyAnswered = database.answers.some(
        (answer) => answer.attemptId === attempt.id && answer.sceneId === input.sceneId,
      );
      if (alreadyAnswered) {
        throw new RepositoryError(
          'already_answered',
          'Pilihan untuk adegan ini sudah dikirim dan tidak dapat diubah.',
        );
      }

      const reasonValidation = validateReason(input.reason);
      if (!reasonValidation.valid) {
        throw new RepositoryError('invalid_reason', reasonValidation.message);
      }

      const storyCase = getCaseById(attempt.caseId);
      if (!storyCase) {
        throw new RepositoryError('not_found', 'Kasus tidak ditemukan.');
      }

      const result = resolveChoice(storyCase, {
        sceneId: input.sceneId,
        choiceId: input.choiceId,
        flags: attempt.flags,
      });
      if (!result.ok) {
        throw new RepositoryError(result.error, ENGINE_ERROR_MESSAGES[result.error]);
      }

      const createdAt = timestamp();
      const answer: Answer = {
        id: generateId(),
        attemptId: attempt.id,
        sceneId: input.sceneId,
        choiceId: input.choiceId,
        reason: input.reason.trim(),
        createdAt,
      };

      const reachedEnding = result.nextKind === 'ending';
      const updatedAttempt: Attempt = {
        ...attempt,
        flags: result.flags,
        status: reachedEnding ? 'completed' : 'in_progress',
        currentSceneId: reachedEnding ? attempt.currentSceneId : result.nextSceneId,
        endingId: reachedEnding ? result.nextSceneId : null,
        completedAt: reachedEnding ? createdAt : null,
      };

      database.answers.push(answer);
      database.attempts[attemptIndex] = updatedAttempt;
      write(database);

      return {
        attempt: updatedAttempt,
        answer,
        choice: result.choice,
        nextSceneId: result.nextSceneId,
        nextKind: result.nextKind,
      };
    },

    async saveReflection(attemptId: string, reflection: Reflection): Promise<Attempt> {
      const database = read();
      const attemptIndex = database.attempts.findIndex(
        (item) => item.id === attemptId && item.studentId === CURRENT_STUDENT_ID,
      );

      if (attemptIndex === -1) {
        throw new RepositoryError('not_found', 'Pengerjaan tidak ditemukan.');
      }

      const attempt = database.attempts[attemptIndex];
      if (attempt.status !== 'completed') {
        throw new RepositoryError(
          'invalid_reflection',
          'Selesaikan cerita terlebih dahulu sebelum menyimpan refleksi.',
        );
      }

      const changeReason = reflection.changeReason.trim();
      const nextConsideration = reflection.nextConsideration.trim();
      if (changeReason.length < 10 || nextConsideration.length < 10) {
        throw new RepositoryError(
          'invalid_reflection',
          'Tuliskan alasan refleksi dan hal yang akan dipertimbangkan minimal 10 karakter.',
        );
      }

      const updatedAttempt: Attempt = {
        ...attempt,
        reflection: {
          opinionChanged: reflection.opinionChanged,
          changeReason,
          nextConsideration,
        },
      };

      database.attempts[attemptIndex] = updatedAttempt;
      write(database);
      return updatedAttempt;
    },
  };
}

/** Instance tunggal untuk aplikasi; storage baru diakses saat method dipanggil. */
export const dummyRepository: Repository = createDummyRepository();
