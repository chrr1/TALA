import { RepositoryError, type StudentSession, type TeacherAccount } from '@/data/repository';
import { createDemoSeedData } from '@/data/dummy/seed';
import type {
  Answer,
  Assignment,
  Attempt,
  Case,
  Class,
  ClassMember,
  Feedback,
  Profile,
} from '@/types/models';

/** Satu kunci localStorage menampung seluruh data dummy agar mudah diperiksa. */
export const DUMMY_STORAGE_KEY = 'thinktrail:dummy:v1';

export interface StoredTeacherCredentials {
  id: string;
  displayName: string;
  email: string;
  password: string;
}

export interface DummyDatabase {
  attempts: Attempt[];
  answers: Answer[];
  customCases: Case[];
  profiles: Profile[];
  classes: Class[];
  members: ClassMember[];
  assignments: Assignment[];
  feedbacks: Feedback[];
  teacherAccounts: StoredTeacherCredentials[];
  activeTeacherId: string | null;
  studentSession: StudentSession | null;
}

function emptyDatabase(): DummyDatabase {
  const seed = createDemoSeedData();
  return {
    attempts: seed.attempts,
    answers: seed.answers,
    customCases: [],
    profiles: seed.profiles,
    classes: seed.classes,
    members: seed.members,
    assignments: seed.assignments,
    feedbacks: seed.feedbacks,
    teacherAccounts: [
      {
        id: 'guru-demo',
        displayName: 'Ibu Sari (Guru Demo)',
        email: 'guru@thinktrail.id',
        password: 'thinktrail2027',
      },
    ],
    activeTeacherId: null,
    studentSession: null,
  };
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

  const defaults = emptyDatabase();
  const hasSeededClasses = Array.isArray(parsed.classes) && parsed.classes.length > 0;

  return {
    attempts: hasSeededClasses
      ? (parsed.attempts as Attempt[])
      : [...defaults.attempts, ...(parsed.attempts as Attempt[])],
    answers: hasSeededClasses
      ? (parsed.answers as Answer[])
      : [...defaults.answers, ...(parsed.answers as Answer[])],
    customCases: Array.isArray(parsed.customCases) ? (parsed.customCases as Case[]) : [],
    profiles: Array.isArray(parsed.profiles) ? (parsed.profiles as Profile[]) : defaults.profiles,
    classes: hasSeededClasses ? (parsed.classes as Class[]) : defaults.classes,
    members: Array.isArray(parsed.members) ? (parsed.members as ClassMember[]) : defaults.members,
    assignments: Array.isArray(parsed.assignments)
      ? (parsed.assignments as Assignment[])
      : defaults.assignments,
    feedbacks: Array.isArray(parsed.feedbacks)
      ? (parsed.feedbacks as Feedback[])
      : defaults.feedbacks,
    teacherAccounts: Array.isArray(parsed.teacherAccounts)
      ? (parsed.teacherAccounts as StoredTeacherCredentials[])
      : defaults.teacherAccounts,
    activeTeacherId:
      typeof parsed.activeTeacherId === 'string' ? parsed.activeTeacherId : null,
    studentSession: isRecord(parsed.studentSession)
      ? (parsed.studentSession as unknown as StudentSession)
      : null,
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

export function toTeacherAccount(account: StoredTeacherCredentials): TeacherAccount {
  return {
    id: account.id,
    displayName: account.displayName,
    email: account.email,
  };
}
