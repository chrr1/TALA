import { CASES, getCaseById } from '@/content/cases';
import {
  RepositoryError,
  type CaseProgressSummary,
  type ClassCaseAnalytics,
  type ClassSummary,
  type Repository,
  type StudentCaseStatus,
  type StudentReflectionItem,
  type StudentSession,
  type SubmitAnswerInput,
  type SubmitAnswerResult,
  type TeacherAccount,
} from '@/data/repository';
import { DEMO_TEACHER_EMAIL, DEMO_TEACHER_ID } from '@/data/dummy/seed';
import {
  loadDatabase,
  saveDatabase,
  toTeacherAccount,
  type DummyDatabase,
} from '@/data/dummy/storage';
import { validateReason } from '@/engine/reason';
import { resolveChoice, validateStory, type ChoiceErrorCode } from '@/engine/storyEngine';
import type {
  Answer,
  Assignment,
  Attempt,
  Case,
  Class,
  Reflection,
} from '@/types/models';

const DEFAULT_STUDENT_ID = 'siswa-demo';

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

function getActiveStudentId(database: DummyDatabase): string {
  return database.studentSession?.studentId ?? DEFAULT_STUDENT_ID;
}

function findActiveAttempt(database: DummyDatabase, caseId: string): Attempt | null {
  const studentId = getActiveStudentId(database);
  const active = database.attempts
    .filter(
      (attempt) =>
        attempt.studentId === studentId &&
        attempt.caseId === caseId &&
        attempt.status === 'in_progress',
    )
    .sort((a, b) => b.attemptNumber - a.attemptNumber);

  return active[0] ?? null;
}

function findLatestAttempt(database: DummyDatabase, caseId: string): Attempt | null {
  const studentId = getActiveStudentId(database);
  const attempts = database.attempts
    .filter((attempt) => attempt.studentId === studentId && attempt.caseId === caseId)
    .sort((a, b) => b.attemptNumber - a.attemptNumber);

  return attempts[0] ?? null;
}

function listPublishedCases(database: DummyDatabase): Case[] {
  return [...CASES, ...database.customCases].filter(
    (storyCase) => storyCase.status === 'published',
  );
}

function findPublishedCase(database: DummyDatabase, caseId: string): Case | null {
  const builtIn = getCaseById(caseId);
  if (builtIn && builtIn.status === 'published') return builtIn;
  const custom = database.customCases.find((item) => item.id === caseId);
  return custom && custom.status === 'published' ? custom : null;
}

function generateJoinCode(existingCodes: Set<string>): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (let attempt = 0; attempt < 20; attempt += 1) {
    let suffix = '';
    for (let i = 0; i < 4; i += 1) {
      suffix += chars[Math.floor(Math.random() * chars.length)];
    }
    const code = `TT-${suffix}`;
    if (!existingCodes.has(code)) return code;
  }
  return `TT-${Date.now().toString(36).slice(-4).toUpperCase()}`;
}

function requireActiveTeacher(database: DummyDatabase): TeacherAccount {
  if (!database.activeTeacherId) {
    throw new RepositoryError('unauthorized', 'Silakan masuk sebagai guru terlebih dahulu.');
  }
  const found = database.teacherAccounts.find((acc) => acc.id === database.activeTeacherId);
  if (!found) {
    throw new RepositoryError('unauthorized', 'Sesi guru tidak ditemukan. Silakan masuk ulang.');
  }
  return toTeacherAccount(found);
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
      return listPublishedCases(read());
    },

    async getCaseById(caseId) {
      return findPublishedCase(read(), caseId);
    },

    async listCaseProgress(caseIds?: string[]): Promise<CaseProgressSummary[]> {
      const database = read();
      const studentId = getActiveStudentId(database);
      const published = listPublishedCases(database);
      const filtered = caseIds
        ? published.filter((storyCase) => caseIds.includes(storyCase.id))
        : published;

      return filtered.map((storyCase) => {
        const studentAttempts = database.attempts.filter(
          (attempt) => attempt.studentId === studentId && attempt.caseId === storyCase.id,
        );
        const completed = studentAttempts.filter((attempt) => attempt.status === 'completed');
        const active = studentAttempts.find((attempt) => attempt.status === 'in_progress');
        const discovered = new Set(
          completed.map((attempt) => attempt.endingId).filter((id): id is string => Boolean(id)),
        );

        const status: CaseProgressSummary['status'] =
          completed.length > 0 ? 'completed' : active ? 'in_progress' : 'not_started';

        return {
          caseId: storyCase.id,
          status,
          discoveredEndings: discovered.size,
          totalEndings: storyCase.endings.length,
          discoveredEndingIds: Array.from(discovered),
        };
      });
    },

    async saveCustomCase(storyCase: Case): Promise<Case> {
      const database = read();
      if (getCaseById(storyCase.id)) {
        throw new RepositoryError(
          'invalid_case',
          'ID kasus bentrok dengan kasus bawaan. Gunakan judul atau ID lain.',
        );
      }

      const issues = validateStory(storyCase);
      if (issues.length > 0) {
        throw new RepositoryError('invalid_case', issues[0].message);
      }

      const existingIndex = database.customCases.findIndex((item) => item.id === storyCase.id);
      if (existingIndex >= 0) {
        database.customCases[existingIndex] = storyCase;
      } else {
        database.customCases.push(storyCase);
      }

      write(database);
      return storyCase;
    },

    async getActiveAttempt(caseId) {
      return findActiveAttempt(read(), caseId);
    },

    async getLatestAttempt(caseId) {
      return findLatestAttempt(read(), caseId);
    },

    async startAttempt(caseId, assignmentId = null) {
      const database = read();
      const studentId = getActiveStudentId(database);

      const storyCase = findPublishedCase(database, caseId);
      if (!storyCase) {
        throw new RepositoryError('not_found', 'Kasus tidak ditemukan.');
      }

      const active = findActiveAttempt(database, caseId);
      if (active) return active;

      const resolvedAssignmentId =
        assignmentId ??
        (database.studentSession
          ? (database.assignments.find(
              (a) =>
                a.classId === database.studentSession?.classId &&
                a.caseId === caseId &&
                a.status === 'active',
            )?.id ?? null)
          : null);

      const previousAttempts = database.attempts.filter(
        (attempt) => attempt.studentId === studentId && attempt.caseId === caseId,
      );
      const attemptNumber =
        previousAttempts.reduce((highest, attempt) => Math.max(highest, attempt.attemptNumber), 0) +
        1;

      const attempt: Attempt = {
        id: generateId(),
        assignmentId: resolvedAssignmentId,
        caseId,
        studentId,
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
      const studentId = getActiveStudentId(database);
      const attemptIndex = database.attempts.findIndex(
        (item) => item.id === input.attemptId && item.studentId === studentId,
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

      const storyCase = findPublishedCase(database, attempt.caseId);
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
      const studentId = getActiveStudentId(database);
      const attemptIndex = database.attempts.findIndex(
        (item) => item.id === attemptId && item.studentId === studentId,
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

    // -----------------------------------------------------------------------
    // Autentikasi Guru (Single Login)
    // -----------------------------------------------------------------------
    async getTeacherSession() {
      const database = read();
      if (!database.activeTeacherId) return null;
      const found = database.teacherAccounts.find((acc) => acc.id === database.activeTeacherId);
      return found ? toTeacherAccount(found) : null;
    },

    async loginTeacher(email, password) {
      const database = read();
      const normalized = email.trim().toLowerCase();
      const found = database.teacherAccounts.find(
        (acc) => acc.email.toLowerCase() === normalized && acc.password === password,
      );
      if (!found) {
        throw new RepositoryError('invalid_credentials', 'Email atau kata sandi guru tidak cocok.');
      }
      database.activeTeacherId = found.id;
      write(database);
      return toTeacherAccount(found);
    },

    async loginDemoTeacher() {
      const database = read();
      const demo =
        database.teacherAccounts.find((acc) => acc.id === DEMO_TEACHER_ID) ??
        database.teacherAccounts.find((acc) => acc.email === DEMO_TEACHER_EMAIL);
      if (!demo) {
        throw new RepositoryError('not_found', 'Akun guru demo tidak tersedia.');
      }
      database.activeTeacherId = demo.id;
      write(database);
      return toTeacherAccount(demo);
    },

    async registerTeacher(displayName, email, password) {
      const database = read();
      const cleanName = displayName.trim();
      const normalizedEmail = email.trim().toLowerCase();

      if (cleanName.length < 2) {
        throw new RepositoryError('invalid_credentials', 'Nama guru minimal 2 karakter.');
      }
      if (!normalizedEmail.includes('@')) {
        throw new RepositoryError('invalid_credentials', 'Format email tidak valid.');
      }
      if (password.length < 6) {
        throw new RepositoryError('invalid_credentials', 'Kata sandi minimal 6 karakter.');
      }
      if (database.teacherAccounts.some((acc) => acc.email.toLowerCase() === normalizedEmail)) {
        throw new RepositoryError('invalid_credentials', 'Email sudah terdaftar sebagai guru.');
      }

      const id = generateId();
      const createdAt = timestamp();
      const account = {
        id,
        displayName: cleanName,
        email: normalizedEmail,
        password,
      };
      database.teacherAccounts.push(account);
      database.profiles.push({
        id,
        displayName: cleanName,
        role: 'teacher',
        createdAt,
      });
      database.activeTeacherId = id;
      write(database);
      return toTeacherAccount(account);
    },

    async logoutTeacher() {
      const database = read();
      database.activeTeacherId = null;
      write(database);
    },

    // -----------------------------------------------------------------------
    // Sesi Kelas Siswa (Tanpa Login — Kode Kelas + Nama Panggilan)
    // -----------------------------------------------------------------------
    async getStudentSession() {
      return read().studentSession;
    },

    async joinClassByCode(joinCode, displayName) {
      const database = read();
      const cleanCode = joinCode.trim().toUpperCase();
      const cleanName = displayName.trim();

      if (cleanName.length < 2) {
        throw new RepositoryError('invalid_class', 'Nama panggilan minimal 2 karakter.');
      }

      const classroom = database.classes.find((c) => c.joinCode.toUpperCase() === cleanCode);
      if (!classroom) {
        throw new RepositoryError(
          'not_found',
          'Kode kelas tidak ditemukan. Periksa kembali kode dari gurumu.',
        );
      }

      // Gunakan kembali sesi jika nama sama di kelas yang sama agar progres tidak hilang.
      const existingSession = database.studentSession;
      const studentId =
        existingSession &&
        existingSession.classId === classroom.id &&
        existingSession.displayName.toLowerCase() === cleanName.toLowerCase()
          ? existingSession.studentId
          : generateId();

      const alreadyMember = database.members.some(
        (m) => m.classId === classroom.id && m.studentId === studentId,
      );
      if (!alreadyMember) {
        const createdAt = timestamp();
        if (!database.profiles.some((p) => p.id === studentId)) {
          database.profiles.push({
            id: studentId,
            displayName: cleanName,
            role: 'student',
            createdAt,
          });
        }
        database.members.push({
          id: generateId(),
          classId: classroom.id,
          studentId,
          joinedAt: createdAt,
        });
      }

      const session: StudentSession = {
        studentId,
        displayName: cleanName,
        classId: classroom.id,
        className: classroom.name,
        joinCode: classroom.joinCode,
      };
      database.studentSession = session;
      write(database);
      return session;
    },

    async leaveClassSession() {
      const database = read();
      database.studentSession = null;
      write(database);
    },

    async listClassCases(classId) {
      const database = read();
      const activeAssignments = database.assignments.filter(
        (a) => a.classId === classId && a.status === 'active',
      );
      return activeAssignments.flatMap((assignment) => {
        const storyCase = findPublishedCase(database, assignment.caseId);
        return storyCase ? [{ storyCase, assignment }] : [];
      });
    },

    // -----------------------------------------------------------------------
    // Dashboard Guru
    // -----------------------------------------------------------------------
    async listTeacherClasses(): Promise<ClassSummary[]> {
      const database = read();
      const teacher = requireActiveTeacher(database);

      const teacherClasses = database.classes.filter((c) => c.teacherId === teacher.id);
      return teacherClasses.map((classroom) => {
        const assignments = database.assignments.filter(
          (a) => a.classId === classroom.id && a.status === 'active',
        );
        const members = database.members.filter((m) => m.classId === classroom.id);
        const memberIds = new Set(members.map((m) => m.studentId));
        const assignmentIds = new Set(assignments.map((a) => a.id));

        const completedStudents = new Set(
          database.attempts
            .filter(
              (att) =>
                att.status === 'completed' &&
                memberIds.has(att.studentId) &&
                (att.assignmentId ? assignmentIds.has(att.assignmentId) : true),
            )
            .map((att) => att.studentId),
        );

        return {
          classroom,
          assignments,
          memberCount: members.length,
          completedCount: completedStudents.size,
        };
      });
    },

    async createClass(name, caseIds) {
      const database = read();
      const teacher = requireActiveTeacher(database);
      const cleanName = name.trim();

      if (cleanName.length < 3) {
        throw new RepositoryError('invalid_class', 'Nama kelas minimal 3 karakter.');
      }
      if (caseIds.length === 0) {
        throw new RepositoryError('invalid_class', 'Pilih minimal satu cerita untuk kelas ini.');
      }

      const existingCodes = new Set(database.classes.map((c) => c.joinCode.toUpperCase()));
      const createdAt = timestamp();
      const classroom: Class = {
        id: generateId(),
        teacherId: teacher.id,
        name: cleanName,
        joinCode: generateJoinCode(existingCodes),
        createdAt,
      };

      const assignments: Assignment[] = caseIds.map((caseId) => ({
        id: generateId(),
        classId: classroom.id,
        caseId,
        assignedBy: teacher.id,
        startAt: createdAt,
        dueAt: null,
        status: 'active',
        createdAt,
      }));

      database.classes.push(classroom);
      database.assignments.push(...assignments);
      write(database);

      return {
        classroom,
        assignments,
        memberCount: 0,
        completedCount: 0,
      };
    },

    async updateClassAssignments(classId, caseIds) {
      const database = read();
      const teacher = requireActiveTeacher(database);

      const classroom = database.classes.find(
        (c) => c.id === classId && c.teacherId === teacher.id,
      );
      if (!classroom) {
        throw new RepositoryError('not_found', 'Kelas tidak ditemukan.');
      }
      if (caseIds.length === 0) {
        throw new RepositoryError('invalid_class', 'Pilih minimal satu cerita aktif.');
      }

      const selectedSet = new Set(caseIds);
      const createdAt = timestamp();

      // Nonaktifkan assignment lama yang tidak lagi dipilih.
      for (const assignment of database.assignments) {
        if (assignment.classId !== classId) continue;
        assignment.status = selectedSet.has(assignment.caseId) ? 'active' : 'closed';
      }

      // Tambahkan assignment baru untuk cerita yang belum ada.
      const existingCaseIds = new Set(
        database.assignments.filter((a) => a.classId === classId).map((a) => a.caseId),
      );
      for (const caseId of caseIds) {
        if (existingCaseIds.has(caseId)) continue;
        database.assignments.push({
          id: generateId(),
          classId,
          caseId,
          assignedBy: teacher.id,
          startAt: createdAt,
          dueAt: null,
          status: 'active',
          createdAt,
        });
      }

      write(database);
      return database.assignments.filter((a) => a.classId === classId && a.status === 'active');
    },

    async getClassAnalytics(classId, caseId): Promise<ClassCaseAnalytics> {
      const database = read();
      const teacher = requireActiveTeacher(database);

      const classroom = database.classes.find(
        (c) => c.id === classId && c.teacherId === teacher.id,
      );
      if (!classroom) {
        throw new RepositoryError('not_found', 'Kelas tidak ditemukan.');
      }

      const storyCase = findPublishedCase(database, caseId);
      if (!storyCase) {
        throw new RepositoryError('not_found', 'Kasus tidak ditemukan.');
      }

      const members = database.members.filter((m) => m.classId === classId);
      const memberIds = new Set(members.map((m) => m.studentId));
      const profileMap = new Map(database.profiles.map((p) => [p.id, p.displayName]));

      // Ambil attempt pertama yang selesai per siswa di kelas ini untuk kasus ini.
      const firstCompletedByStudent = new Map<string, Attempt>();
      const sortedAttempts = database.attempts
        .filter(
          (att) =>
            att.caseId === caseId &&
            att.status === 'completed' &&
            memberIds.has(att.studentId),
        )
        .sort((a, b) => a.attemptNumber - b.attemptNumber);

      for (const attempt of sortedAttempts) {
        if (!firstCompletedByStudent.has(attempt.studentId)) {
          firstCompletedByStudent.set(attempt.studentId, attempt);
        }
      }

      const completedAttempts = [...firstCompletedByStudent.values()];
      const completedCount = completedAttempts.length;

      const endingCounts = new Map<string, number>();
      for (const attempt of completedAttempts) {
        if (!attempt.endingId) continue;
        endingCounts.set(attempt.endingId, (endingCounts.get(attempt.endingId) ?? 0) + 1);
      }

      const endingDistribution = storyCase.endings.map((ending) => {
        const count = endingCounts.get(ending.id) ?? 0;
        const percentage = completedCount > 0 ? Math.round((count / completedCount) * 100) : 0;
        return {
          endingId: ending.id,
          endingTitle: ending.title,
          count,
          percentage,
        };
      });

      const completedAttemptIds = new Set(completedAttempts.map((a) => a.id));
      const relevantAnswers = database.answers.filter((ans) =>
        completedAttemptIds.has(ans.attemptId),
      );

      const sceneChoiceStats = storyCase.scenes.map((scene) => {
        const sceneAnswers = relevantAnswers.filter((ans) => ans.sceneId === scene.id);
        const totalAnswers = sceneAnswers.length;
        const choices = scene.choices.map((choice) => {
          const count = sceneAnswers.filter((ans) => ans.choiceId === choice.id).length;
          const percentage = totalAnswers > 0 ? Math.round((count / totalAnswers) * 100) : 0;
          return {
            choiceId: choice.id,
            choiceText: choice.text,
            count,
            percentage,
          };
        });
        return {
          sceneId: scene.id,
          sceneTitle: scene.title,
          totalAnswers,
          choices,
        };
      });

      const studentReflections: StudentReflectionItem[] = completedAttempts.map((attempt) => {
        const ending = storyCase.endings.find((e) => e.id === attempt.endingId);
        return {
          attemptId: attempt.id,
          studentName: profileMap.get(attempt.studentId) ?? 'Siswa',
          endingId: attempt.endingId,
          endingTitle: ending?.title ?? 'Selesai',
          reflection: attempt.reflection,
          completedAt: attempt.completedAt,
        };
      });

      const studentStatuses: StudentCaseStatus[] = members.map((member) => {
        const studentAttempts = database.attempts.filter(
          (att) => att.caseId === caseId && att.studentId === member.studentId,
        );
        const completedList = studentAttempts.filter((att) => att.status === 'completed');
        const activeAttempt = studentAttempts.find((att) => att.status === 'in_progress');
        const discovered = new Set(
          completedList
            .map((att) => att.endingId)
            .filter((id): id is string => Boolean(id)),
        );
        const firstCompleted = firstCompletedByStudent.get(member.studentId);
        const latestEnding = firstCompleted?.endingId
          ? storyCase.endings.find((e) => e.id === firstCompleted.endingId)
          : undefined;

        const status: StudentCaseStatus['status'] =
          completedList.length > 0
            ? 'completed'
            : activeAttempt
              ? 'in_progress'
              : 'not_started';

        return {
          studentId: member.studentId,
          studentName: profileMap.get(member.studentId) ?? 'Siswa',
          status,
          discoveredEndings: discovered.size,
          totalEndings: storyCase.endings.length,
          latestEndingTitle: latestEnding?.title ?? null,
          hasReflection: Boolean(firstCompleted?.reflection),
        };
      });

      return {
        classroom,
        storyCase,
        totalStudents: members.length,
        completedStudents: completedCount,
        endingDistribution,
        sceneChoiceStats,
        studentReflections,
        studentStatuses,
      };
    },
  };
}

/** Instance tunggal untuk aplikasi; storage baru diakses saat method dipanggil. */
export const dummyRepository: Repository = createDummyRepository();
