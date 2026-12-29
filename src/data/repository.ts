import type {
  Answer,
  Assignment,
  Attempt,
  Case,
  Choice,
  Class,
  Reflection,
} from '@/types/models';

/**
 * Kontrak akses data ThinkTrail.
 *
 * Komponen hanya boleh berbicara dengan repository ini, tidak pernah
 * langsung ke localStorage atau Supabase.
 */

export type RepositoryErrorCode =
  | 'storage_unavailable'
  | 'storage_error'
  | 'not_found'
  | 'unauthorized'
  | 'invalid_reason'
  | 'attempt_completed'
  | 'scene_mismatch'
  | 'already_answered'
  | 'scene_not_found'
  | 'choice_not_found'
  | 'choice_unavailable'
  | 'target_not_found'
  | 'invalid_reflection'
  | 'invalid_case'
  | 'invalid_class'
  | 'invalid_credentials';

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

export interface CaseProgressSummary {
  caseId: string;
  status: 'not_started' | 'in_progress' | 'completed';
  discoveredEndings: number;
  totalEndings: number;
  /** Daftar ID ending yang sudah pernah dicapai siswa pada kasus ini. */
  discoveredEndingIds: string[];
}

export interface TeacherAccount {
  id: string;
  displayName: string;
  email: string;
}

export interface StudentSession {
  studentId: string;
  displayName: string;
  classId: string;
  className: string;
  joinCode: string;
}

export interface ClassSummary {
  classroom: Class;
  assignments: Assignment[];
  memberCount: number;
  completedCount: number;
}

export interface ChoiceStat {
  choiceId: string;
  choiceText: string;
  count: number;
  percentage: number;
}

export interface SceneChoiceStat {
  sceneId: string;
  sceneTitle: string;
  totalAnswers: number;
  choices: ChoiceStat[];
}

export interface EndingStat {
  endingId: string;
  endingTitle: string;
  count: number;
  percentage: number;
}

export interface StudentReflectionItem {
  attemptId: string;
  studentName: string;
  endingId: string | null;
  endingTitle: string;
  reflection: Reflection | null;
  completedAt: string | null;
}

export interface StudentCaseStatus {
  studentId: string;
  studentName: string;
  status: 'not_started' | 'in_progress' | 'completed';
  discoveredEndings: number;
  totalEndings: number;
  latestEndingTitle: string | null;
  hasReflection: boolean;
}

export interface ClassCaseAnalytics {
  classroom: Class;
  storyCase: Case;
  totalStudents: number;
  completedStudents: number;
  endingDistribution: EndingStat[];
  sceneChoiceStats: SceneChoiceStat[];
  studentReflections: StudentReflectionItem[];
  /** Status progres seluruh anggota kelas (termasuk yang belum mulai/selesai). */
  studentStatuses: StudentCaseStatus[];
}

export interface Repository {
  /** Daftar kasus yang sudah diterbitkan (bawaan + materi yang dibuat). */
  listCases(): Promise<Case[]>;
  getCaseById(caseId: string): Promise<Case | null>;
  /** Ringkasan progres belajar siswa per kasus untuk Learning Path. */
  listCaseProgress(caseIds?: string[]): Promise<CaseProgressSummary[]>;
  /** Menyimpan kasus baru atau memperbarui kasus kustom setelah validasi struktur. */
  saveCustomCase(storyCase: Case): Promise<Case>;

  /** Permainan yang sedang berjalan milik pengguna aktif; `null` jika tidak ada. */
  getActiveAttempt(caseId: string): Promise<Attempt | null>;
  /** Permainan terakhir milik pengguna aktif untuk kasus ini (bisa yang sudah selesai). */
  getLatestAttempt(caseId: string): Promise<Attempt | null>;

  /** Membuat permainan baru, atau mengembalikan yang sedang berjalan bila ada. */
  startAttempt(caseId: string, assignmentId?: string | null): Promise<Attempt>;
  listAnswers(attemptId: string): Promise<Answer[]>;

  /**
   * Mengirim satu pilihan beserta alasannya.
   * Pilihan yang sudah terkirim tidak dapat diubah dalam permainan yang sama.
   */
  submitAnswer(input: SubmitAnswerInput): Promise<SubmitAnswerResult>;

  /** Menyimpan paragraf refleksi akhir setelah kasus selesai. */
  saveReflection(attemptId: string, reflection: Reflection): Promise<Attempt>;

  // -------------------------------------------------------------------------
  // Autentikasi Guru (Single Login)
  // -------------------------------------------------------------------------
  getTeacherSession(): Promise<TeacherAccount | null>;
  loginTeacher(email: string, password: string): Promise<TeacherAccount>;
  loginDemoTeacher(): Promise<TeacherAccount>;
  registerTeacher(displayName: string, email: string, password: string): Promise<TeacherAccount>;
  logoutTeacher(): Promise<void>;

  // -------------------------------------------------------------------------
  // Sesi Kelas Siswa (Tanpa Login — Kode Kelas + Nama Panggilan)
  // -------------------------------------------------------------------------
  getStudentSession(): Promise<StudentSession | null>;
  joinClassByCode(joinCode: string, displayName: string): Promise<StudentSession>;
  leaveClassSession(): Promise<void>;
  listClassCases(classId: string): Promise<Array<{ storyCase: Case; assignment: Assignment }>>;

  // -------------------------------------------------------------------------
  // Dashboard Guru (Buat Kelas, Pilih Multiple Cerita, Analitik & Refleksi)
  // -------------------------------------------------------------------------
  listTeacherClasses(): Promise<ClassSummary[]>;
  createClass(name: string, caseIds: string[]): Promise<ClassSummary>;
  updateClassAssignments(classId: string, caseIds: string[]): Promise<Assignment[]>;
  getClassAnalytics(classId: string, caseId: string): Promise<ClassCaseAnalytics>;
}
