import { describe, expect, it } from 'vitest';
import {
  createDummyRepository,
  type DummyRepositoryOptions,
} from '@/data/dummy/dummyRepository';
import { DUMMY_STORAGE_KEY } from '@/data/dummy/storage';
import type { Repository } from '@/data/repository';

class MemoryStorage implements Storage {
  private readonly data = new Map<string, string>();

  get length(): number {
    return this.data.size;
  }

  clear(): void {
    this.data.clear();
  }

  getItem(key: string): string | null {
    return this.data.get(key) ?? null;
  }

  key(index: number): string | null {
    return [...this.data.keys()][index] ?? null;
  }

  removeItem(key: string): void {
    this.data.delete(key);
  }

  setItem(key: string, value: string): void {
    this.data.set(key, value);
  }
}

const SUNGAI = 'sungai-hitam-di-desa-kami';
const REASON = 'Saya mempertimbangkan bukti dan dampaknya bagi warga.';

function deterministicOptions(storage: Storage): DummyRepositoryOptions {
  let idCounter = 0;
  let tick = 0;
  return {
    storage,
    generateId: () => `id-${++idCounter}`,
    now: () => new Date(Date.UTC(2026, 11, 27, 10, 0, tick++)),
  };
}

function setup() {
  const storage = new MemoryStorage();
  const repository = createDummyRepository(deterministicOptions(storage));
  return { storage, repository };
}

async function playSteps(
  repository: Repository,
  caseId: string,
  steps: Array<[choiceId: string, reason?: string]>,
) {
  const attempt = await repository.startAttempt(caseId);
  let current = attempt;
  let lastResult: Awaited<ReturnType<Repository['submitAnswer']>> | null = null;

  for (const [choiceId, reason = REASON] of steps) {
    lastResult = await repository.submitAnswer({
      attemptId: attempt.id,
      sceneId: current.currentSceneId,
      choiceId,
      reason,
    });
    current = lastResult.attempt;
  }

  return { firstAttempt: attempt, attempt: current, lastResult };
}

describe('dummyRepository — daftar kasus', () => {
  it('memuat enam kasus terbitan dan mengembalikan null untuk id tak dikenal', async () => {
    const { repository } = setup();

    const cases = await repository.listCases();
    expect(cases.map((storyCase) => storyCase.id)).toEqual([
      'kancil-dan-kebun-timun',
      'lomba-hutan-kura-kura-kelinci',
      'sungai-hitam-di-desa-kami',
      'informasi-tanpa-sumber',
      'dilema-jawaban-tugas',
      'grup-tanpa-rani',
    ]);
    expect(await repository.getCaseById(SUNGAI)).not.toBeNull();
    expect(await repository.getCaseById('tidak-ada')).toBeNull();
  });
});

describe('dummyRepository — memulai dan melanjutkan permainan', () => {
  it('membuat permainan pertama di adegan awal', async () => {
    const { repository } = setup();

    expect(await repository.getActiveAttempt(SUNGAI)).toBeNull();
    expect(await repository.getLatestAttempt(SUNGAI)).toBeNull();

    const attempt = await repository.startAttempt(SUNGAI);
    expect(attempt).toMatchObject({
      caseId: SUNGAI,
      attemptNumber: 1,
      status: 'in_progress',
      flags: {},
      currentSceneId: 'S1',
      endingId: null,
      reflection: null,
      completedAt: null,
    });
  });

  it('idempoten: memulai dua kali mengembalikan permainan yang sama', async () => {
    const { repository, storage } = setup();

    const first = await repository.startAttempt(SUNGAI);
    const second = await repository.startAttempt(SUNGAI);

    expect(second.id).toBe(first.id);
    const stored = JSON.parse(storage.getItem(DUMMY_STORAGE_KEY) ?? '{}') as {
      attempts: Array<{ studentId?: string }>;
    };
    const studentAttempts = stored.attempts.filter((a) => a.studentId === 'siswa-demo');
    expect(studentAttempts).toHaveLength(1);
  });

  it('menolak kasus yang tidak ada', async () => {
    const { repository } = setup();
    await expect(repository.startAttempt('tidak-ada')).rejects.toMatchObject({
      name: 'RepositoryError',
      code: 'not_found',
    });
  });

  it('menyimpan jawaban dan melanjutkan progres setelah refresh', async () => {
    const storage = new MemoryStorage();
    const beforeRefresh = createDummyRepository(deterministicOptions(storage));
    const attempt = await beforeRefresh.startAttempt(SUNGAI);

    const result = await beforeRefresh.submitAnswer({
      attemptId: attempt.id,
      sceneId: 'S1',
      choiceId: 's1-kumpulkan-bukti',
      reason: '   Saya ingin memeriksa bukti dulu sebelum bersikap.   ',
    });

    expect(result.nextSceneId).toBe('S2C');
    expect(result.nextKind).toBe('scene');
    expect(result.attempt).toMatchObject({
      status: 'in_progress',
      currentSceneId: 'S2C',
      flags: { dipercaya: true },
      endingId: null,
    });
    expect(result.answer.reason).toBe('Saya ingin memeriksa bukti dulu sebelum bersikap.');

    // Simulasi refresh: instance repository baru membaca storage yang sama.
    const afterRefresh = createDummyRepository({ storage });
    const resumed = await afterRefresh.getActiveAttempt(SUNGAI);
    expect(resumed).toMatchObject({
      id: attempt.id,
      currentSceneId: 'S2C',
      flags: { dipercaya: true },
      status: 'in_progress',
    });

    const answers = await afterRefresh.listAnswers(attempt.id);
    expect(answers).toHaveLength(1);
    expect(answers[0]).toMatchObject({
      sceneId: 'S1',
      choiceId: 's1-kumpulkan-bukti',
    });
  });
});

describe('dummyRepository — aturan permainan', () => {
  it('menolak alasan yang kurang dari 20 karakter dan tidak menyimpan apa pun', async () => {
    const { repository } = setup();
    const attempt = await repository.startAttempt(SUNGAI);

    await expect(
      repository.submitAnswer({
        attemptId: attempt.id,
        sceneId: 'S1',
        choiceId: 's1-diam',
        reason: 'terlalu pendek',
      }),
    ).rejects.toMatchObject({ code: 'invalid_reason' });

    const active = await repository.getActiveAttempt(SUNGAI);
    expect(active).toMatchObject({ currentSceneId: 'S1', flags: {} });
    expect(await repository.listAnswers(attempt.id)).toEqual([]);
  });

  it('tidak bisa mengubah pilihan yang sudah dikirim dalam permainan yang sama', async () => {
    const { repository } = setup();
    const attempt = await repository.startAttempt(SUNGAI);

    await repository.submitAnswer({
      attemptId: attempt.id,
      sceneId: 'S1',
      choiceId: 's1-sebarkan-video',
      reason: REASON,
    });

    await expect(
      repository.submitAnswer({
        attemptId: attempt.id,
        sceneId: 'S1',
        choiceId: 's1-kumpulkan-bukti',
        reason: REASON,
      }),
    ).rejects.toMatchObject({ code: 'scene_mismatch' });

    const answers = await repository.listAnswers(attempt.id);
    expect(answers).toHaveLength(1);
    expect(answers[0].choiceId).toBe('s1-sebarkan-video');
  });

  it('menolak pilihan yang syaratnya tidak terpenuhi tanpa memajukan cerita', async () => {
    const { repository } = setup();
    const { attempt, lastResult } = await playSteps(repository, SUNGAI, [
      ['s1-sebarkan-video'],
      ['s2a-minta-maaf-cari-bukti'],
      ['s3-tenggat-dan-periksa'],
    ]);

    expect(lastResult?.nextSceneId).toBe('S4');
    expect(attempt.currentSceneId).toBe('S4');

    await expect(
      repository.submitAnswer({
        attemptId: attempt.id,
        sceneId: 'S4',
        choiceId: 's4-bantuan-cicilan-dipercaya',
        reason: REASON,
      }),
    ).rejects.toMatchObject({ code: 'choice_unavailable' });

    const active = await repository.getActiveAttempt(SUNGAI);
    expect(active).toMatchObject({ currentSceneId: 'S4', flags: { dipercaya: false } });
    expect(await repository.listAnswers(attempt.id)).toHaveLength(3);
  });

  it('menamatkan cerita di E5 ketika dipercaya=true', async () => {
    const { repository } = setup();
    const { attempt, lastResult } = await playSteps(repository, SUNGAI, [
      ['s1-kumpulkan-bukti'],
      ['s2c-temui-pak-darto'],
      ['s3-tenggat-dan-periksa'],
      ['s4-bantuan-cicilan-dipercaya'],
    ]);

    expect(lastResult?.nextKind).toBe('ending');
    expect(lastResult?.nextSceneId).toBe('E5');
    expect(attempt).toMatchObject({
      status: 'completed',
      endingId: 'E5',
      currentSceneId: 'S4',
      flags: { dipercaya: true },
    });
    expect(attempt.completedAt).not.toBeNull();
    expect(await repository.getActiveAttempt(SUNGAI)).toBeNull();
    expect(await repository.getLatestAttempt(SUNGAI)).toMatchObject({
      id: attempt.id,
      endingId: 'E5',
      status: 'completed',
    });

    await expect(
      repository.submitAnswer({
        attemptId: attempt.id,
        sceneId: 'S4',
        choiceId: 's4-pemilik-menanggung',
        reason: REASON,
      }),
    ).rejects.toMatchObject({ code: 'attempt_completed' });
  });

  it('menamatkan cerita di E6 ketika dipercaya=false', async () => {
    const { repository } = setup();
    const { attempt, lastResult } = await playSteps(repository, SUNGAI, [
      ['s1-diam'],
      ['s2b-akhirnya-bersuara'],
      ['s3-tenggat-dan-periksa'],
      ['s4-bantuan-cicilan-tidak-dipercaya'],
    ]);

    expect(lastResult?.nextKind).toBe('ending');
    expect(lastResult?.nextSceneId).toBe('E6');
    expect(attempt).toMatchObject({
      status: 'completed',
      endingId: 'E6',
      flags: { dipercaya: false },
    });
  });

  it('membuat nomor permainan baru setelah permainan sebelumnya selesai', async () => {
    const { repository } = setup();
    await playSteps(repository, SUNGAI, [['s1-sebarkan-video'], ['s2a-desak-tutup']]);

    const second = await repository.startAttempt(SUNGAI);
    expect(second.attemptNumber).toBe(2);
    expect(second.status).toBe('in_progress');
    expect(second.endingId).toBeNull();
    expect(second.currentSceneId).toBe('S1');
    expect(second.flags).toEqual({});
    expect(await repository.getActiveAttempt(SUNGAI)).toMatchObject({
      id: second.id,
      attemptNumber: 2,
    });
    expect(await repository.getLatestAttempt(SUNGAI)).toMatchObject({
      id: second.id,
      attemptNumber: 2,
    });
  });

  it('bisa menamatkan kasus PRD "Informasi Tanpa Sumber"', async () => {
    const { repository } = setup();
    const { attempt, lastResult } = await playSteps(repository, 'informasi-tanpa-sumber', [
      ['s1-cari-pengumuman'],
      ['s2b-konfirmasi-wali-kelas'],
      ['s3-bagikan-tautan'],
    ]);

    expect(lastResult?.nextSceneId).toBe('E3');
    expect(attempt).toMatchObject({ status: 'completed', endingId: 'E3' });
  });
});

describe('dummyRepository — penanganan galat penyimpanan', () => {
  it('melaporkan data tersimpan yang rusak', async () => {
    const { repository, storage } = setup();
    storage.setItem(DUMMY_STORAGE_KEY, 'bukan json');

    await expect(repository.getActiveAttempt(SUNGAI)).rejects.toMatchObject({
      name: 'RepositoryError',
      code: 'storage_error',
    });
  });

  it('melaporkan penyimpanan yang tidak dapat diakses', async () => {
    const brokenStorage: Storage = {
      length: 0,
      clear() {},
      getItem() {
        throw new Error('diblokir');
      },
      key: () => null,
      removeItem() {},
      setItem() {},
    };
    const repository = createDummyRepository({ storage: brokenStorage });

    await expect(repository.getActiveAttempt(SUNGAI)).rejects.toMatchObject({
      code: 'storage_unavailable',
    });
  });
});
