import type {
  Answer,
  Assignment,
  Attempt,
  Class,
  ClassMember,
  Feedback,
  Profile,
} from '@/types/models';

export const DEMO_TEACHER_ID = 'guru-demo';
export const DEMO_TEACHER_EMAIL = 'guru@thinktrail.id';
export const DEMO_CLASS_ID = 'kelas-demo-8a';
export const DEMO_CLASS_CODE = 'TT-8A42';

export interface DemoSeedData {
  profiles: Profile[];
  classes: Class[];
  members: ClassMember[];
  assignments: Assignment[];
  attempts: Attempt[];
  answers: Answer[];
  feedbacks: Feedback[];
}

/**
 * Data contoh awal agar Guru / Juri langsung melihat kelas, sebaran pilihan,
 * dan refleksi siswa saat membuka Dashboard Guru.
 */
export function createDemoSeedData(): DemoSeedData {
  const baseDate = '2026-12-27T08:00:00.000Z';

  const profiles: Profile[] = [
    { id: DEMO_TEACHER_ID, displayName: 'Ibu Sari (Guru Demo)', role: 'teacher', createdAt: baseDate },
    { id: 'demo-s1', displayName: 'Alya', role: 'student', createdAt: baseDate },
    { id: 'demo-s2', displayName: 'Bima', role: 'student', createdAt: baseDate },
    { id: 'demo-s3', displayName: 'Citra', role: 'student', createdAt: baseDate },
    { id: 'demo-s4', displayName: 'Dimas', role: 'student', createdAt: baseDate },
    { id: 'demo-s5', displayName: 'Eka', role: 'student', createdAt: baseDate },
    { id: 'demo-s6', displayName: 'Fajar', role: 'student', createdAt: baseDate },
  ];

  const classes: Class[] = [
    {
      id: DEMO_CLASS_ID,
      teacherId: DEMO_TEACHER_ID,
      name: 'Kelas VIII-A PPKn (Data Contoh)',
      joinCode: DEMO_CLASS_CODE,
      createdAt: baseDate,
    },
  ];

  const members: ClassMember[] = ['demo-s1', 'demo-s2', 'demo-s3', 'demo-s4', 'demo-s5', 'demo-s6'].map(
    (studentId, idx) => ({
      id: `member-demo-${idx + 1}`,
      classId: DEMO_CLASS_ID,
      studentId,
      joinedAt: baseDate,
    }),
  );

  const assignments: Assignment[] = [
    {
      id: 'assign-sungai-8a',
      classId: DEMO_CLASS_ID,
      caseId: 'sungai-hitam-di-desa-kami',
      assignedBy: DEMO_TEACHER_ID,
      startAt: baseDate,
      dueAt: null,
      status: 'active',
      createdAt: baseDate,
    },
    {
      id: 'assign-info-8a',
      classId: DEMO_CLASS_ID,
      caseId: 'informasi-tanpa-sumber',
      assignedBy: DEMO_TEACHER_ID,
      startAt: baseDate,
      dueAt: null,
      status: 'active',
      createdAt: baseDate,
    },
  ];

  const attempts: Attempt[] = [
    {
      id: 'att-demo-1',
      assignmentId: 'assign-sungai-8a',
      caseId: 'sungai-hitam-di-desa-kami',
      studentId: 'demo-s1',
      attemptNumber: 1,
      status: 'completed',
      flags: { dipercaya: true },
      currentSceneId: 'S4',
      endingId: 'E5',
      reflection: {
        opinionChanged: false,
        changeReason:
          'Dari awal aku memilih cek bukti dulu agar tidak menuduh pabrik secara sepihak dan ternyata memang ada sumber limbah lain.',
        nextConsideration:
          'Selalu periksa data lapangan dan ajak semua pihak berdiskusi sebelum mengambil tindakan.',
      },
      startedAt: '2026-12-27T09:00:00.000Z',
      completedAt: '2026-12-27T09:08:00.000Z',
    },
    {
      id: 'att-demo-2',
      assignmentId: 'assign-sungai-8a',
      caseId: 'sungai-hitam-di-desa-kami',
      studentId: 'demo-s2',
      attemptNumber: 1,
      status: 'completed',
      flags: { dipercaya: false },
      currentSceneId: 'S2A',
      endingId: 'E1',
      reflection: {
        opinionChanged: true,
        changeReason:
          'Tadinya aku langsung menyebarkan video karena panik, tapi ternyata menutup pabrik tanpa bukti justru merugikan pekerja.',
        nextConsideration:
          'Tidak langsung menyebarkan video viral sebelum tahu fakta dan sumber pencemaran sebenarnya.',
      },
      startedAt: '2026-12-27T09:10:00.000Z',
      completedAt: '2026-12-27T09:16:00.000Z',
    },
    {
      id: 'att-demo-3',
      assignmentId: 'assign-sungai-8a',
      caseId: 'sungai-hitam-di-desa-kami',
      studentId: 'demo-s3',
      attemptNumber: 1,
      status: 'completed',
      flags: { dipercaya: true },
      currentSceneId: 'S4',
      endingId: 'E5',
      reflection: {
        opinionChanged: false,
        changeReason:
          'Solusi cicilan dan pengawasan bersama membuat sungai pulih tanpa membuat 20 warga kehilangan mata pencaharian.',
        nextConsideration:
          'Menimbang keseimbangan antara dampak lingkungan dan ekonomi warga sekitar.',
      },
      startedAt: '2026-12-27T09:20:00.000Z',
      completedAt: '2026-12-27T09:27:00.000Z',
    },
    {
      id: 'att-demo-4',
      assignmentId: 'assign-sungai-8a',
      caseId: 'sungai-hitam-di-desa-kami',
      studentId: 'demo-s4',
      attemptNumber: 1,
      status: 'completed',
      flags: { dipercaya: false },
      currentSceneId: 'S4',
      endingId: 'E6',
      reflection: {
        opinionChanged: true,
        changeReason:
          'Aku baru sadar sikap terburu-buru di awal membuat warga tetap saling curiga meski akhirnya ada kesepakatan.',
        nextConsideration:
          'Menjaga kepercayaan warga dengan mencari fakta terlebih dahulu.',
      },
      startedAt: '2026-12-27T09:30:00.000Z',
      completedAt: '2026-12-27T09:38:00.000Z',
    },
    {
      id: 'att-demo-5',
      assignmentId: 'assign-sungai-8a',
      caseId: 'sungai-hitam-di-desa-kami',
      studentId: 'demo-s5',
      attemptNumber: 1,
      status: 'completed',
      flags: { dipercaya: true },
      currentSceneId: 'S3',
      endingId: 'E3',
      reflection: {
        opinionChanged: true,
        changeReason:
          'Menunggu pemeriksaan tanpa tindakan sementara ternyata membuat pencemaran berlarut dan warga sakit.',
        nextConsideration:
          'Memberi tindakan sementara atau tenggat jelas sambil menunggu hasil pemeriksaan lengkap.',
      },
      startedAt: '2026-12-27T09:40:00.000Z',
      completedAt: '2026-12-27T09:46:00.000Z',
    },
    {
      id: 'att-demo-6',
      assignmentId: 'assign-sungai-8a',
      caseId: 'sungai-hitam-di-desa-kami',
      studentId: 'demo-s6',
      attemptNumber: 1,
      status: 'completed',
      flags: { dipercaya: true },
      currentSceneId: 'S4',
      endingId: 'E5',
      reflection: {
        opinionChanged: false,
        changeReason:
          'Mengumpulkan bukti sejak awal membantu diskusi warga lebih tenang dan objektif.',
        nextConsideration:
          'Berani mencari kebenaran meski awalnya disalahpahami teman.',
      },
      startedAt: '2026-12-27T09:50:00.000Z',
      completedAt: '2026-12-27T09:57:00.000Z',
    },
  ];

  const answers: Answer[] = [
    // Alya -> E5
    { id: 'ans-d1', attemptId: 'att-demo-1', sceneId: 'S1', choiceId: 's1-kumpulkan-bukti', reason: 'Kumpulkan bukti dulu', createdAt: '2026-12-27T09:01:00.000Z' },
    { id: 'ans-d2', attemptId: 'att-demo-1', sceneId: 'S2C', choiceId: 's2c-jelaskan-ke-warga', reason: 'Jelaskan ke warga', createdAt: '2026-12-27T09:03:00.000Z' },
    { id: 'ans-d3', attemptId: 'att-demo-1', sceneId: 'S3', choiceId: 's3-tenggat-dan-periksa', reason: 'Beri tenggat dan periksa', createdAt: '2026-12-27T09:05:00.000Z' },
    { id: 'ans-d4', attemptId: 'att-demo-1', sceneId: 'S4', choiceId: 's4-bantuan-cicilan-dipercaya', reason: 'Bantuan desa dan cicilan', createdAt: '2026-12-27T09:07:00.000Z' },
    // Bima -> E1
    { id: 'ans-d5', attemptId: 'att-demo-2', sceneId: 'S1', choiceId: 's1-sebarkan-video', reason: 'Sebarkan video ke grup lain', createdAt: '2026-12-27T09:11:00.000Z' },
    { id: 'ans-d6', attemptId: 'att-demo-2', sceneId: 'S2A', choiceId: 's2a-desak-tutup', reason: 'Tetap desak pabrik ditutup', createdAt: '2026-12-27T09:14:00.000Z' },
    // Citra -> E5
    { id: 'ans-d7', attemptId: 'att-demo-3', sceneId: 'S1', choiceId: 's1-kumpulkan-bukti', reason: 'Kumpulkan bukti dulu', createdAt: '2026-12-27T09:21:00.000Z' },
    { id: 'ans-d8', attemptId: 'att-demo-3', sceneId: 'S2C', choiceId: 's2c-temui-pak-darto', reason: 'Temui Pak Darto', createdAt: '2026-12-27T09:23:00.000Z' },
    { id: 'ans-d9', attemptId: 'att-demo-3', sceneId: 'S3', choiceId: 's3-tenggat-dan-periksa', reason: 'Beri tenggat', createdAt: '2026-12-27T09:25:00.000Z' },
    { id: 'ans-d10', attemptId: 'att-demo-3', sceneId: 'S4', choiceId: 's4-bantuan-cicilan-dipercaya', reason: 'Bantuan desa dan cicilan', createdAt: '2026-12-27T09:26:00.000Z' },
    // Dimas -> E6
    { id: 'ans-d11', attemptId: 'att-demo-4', sceneId: 'S1', choiceId: 's1-sebarkan-video', reason: 'Sebarkan video', createdAt: '2026-12-27T09:31:00.000Z' },
    { id: 'ans-d12', attemptId: 'att-demo-4', sceneId: 'S2A', choiceId: 's2a-minta-maaf-cari-bukti', reason: 'Minta maaf dan cari bukti', createdAt: '2026-12-27T09:33:00.000Z' },
    { id: 'ans-d13', attemptId: 'att-demo-4', sceneId: 'S3', choiceId: 's3-tenggat-dan-periksa', reason: 'Beri tenggat', createdAt: '2026-12-27T09:35:00.000Z' },
    { id: 'ans-d14', attemptId: 'att-demo-4', sceneId: 'S4', choiceId: 's4-bantuan-cicilan-tidak-dipercaya', reason: 'Bantuan desa dan cicilan', createdAt: '2026-12-27T09:37:00.000Z' },
    // Eka -> E3
    { id: 'ans-d15', attemptId: 'att-demo-5', sceneId: 'S1', choiceId: 's1-kumpulkan-bukti', reason: 'Kumpulkan bukti dulu', createdAt: '2026-12-27T09:41:00.000Z' },
    { id: 'ans-d16', attemptId: 'att-demo-5', sceneId: 'S2C', choiceId: 's2c-jelaskan-ke-warga', reason: 'Jelaskan ke warga', createdAt: '2026-12-27T09:43:00.000Z' },
    { id: 'ans-d17', attemptId: 'att-demo-5', sceneId: 'S3', choiceId: 's3-tunggu-pemeriksaan', reason: 'Tunggu semua sumber diperiksa', createdAt: '2026-12-27T09:45:00.000Z' },
    // Fajar -> E5
    { id: 'ans-d18', attemptId: 'att-demo-6', sceneId: 'S1', choiceId: 's1-kumpulkan-bukti', reason: 'Kumpulkan bukti dulu', createdAt: '2026-12-27T09:51:00.000Z' },
    { id: 'ans-d19', attemptId: 'att-demo-6', sceneId: 'S2C', choiceId: 's2c-temui-pak-darto', reason: 'Temui Pak Darto', createdAt: '2026-12-27T09:53:00.000Z' },
    { id: 'ans-d20', attemptId: 'att-demo-6', sceneId: 'S3', choiceId: 's3-tenggat-dan-periksa', reason: 'Beri tenggat', createdAt: '2026-12-27T09:55:00.000Z' },
    { id: 'ans-d21', attemptId: 'att-demo-6', sceneId: 'S4', choiceId: 's4-bantuan-cicilan-dipercaya', reason: 'Bantuan desa dan cicilan', createdAt: '2026-12-27T09:56:00.000Z' },
  ];

  const feedbacks: Feedback[] = [
    {
      id: 'fb-demo-1',
      attemptId: 'att-demo-1',
      teacherId: DEMO_TEACHER_ID,
      content: 'Bagus Alya, refleksimu sudah mempertimbangkan bukti lapangan dan dampak ekonomi warga.',
      createdAt: '2026-12-27T10:00:00.000Z',
      updatedAt: '2026-12-27T10:00:00.000Z',
    },
  ];

  return { profiles, classes, members, assignments, attempts, answers, feedbacks };
}
