import { describe, expect, it } from 'vitest';
import { createDummyRepository } from '@/data/dummy/dummyRepository';
import {
  createStarterCaseTemplate,
  parseAndValidateCase,
  slugifyCaseId,
} from '@/lib/caseSchema';

class MemoryStorage implements Storage {
  private readonly data = new Map<string, string>();
  get length() {
    return this.data.size;
  }
  clear() {
    this.data.clear();
  }
  getItem(key: string) {
    return this.data.get(key) ?? null;
  }
  key(index: number) {
    return [...this.data.keys()][index] ?? null;
  }
  removeItem(key: string) {
    this.data.delete(key);
  }
  setItem(key: string, value: string) {
    this.data.set(key, value);
  }
}

describe('caseSchema & custom case repository', () => {
  it('memvalidasi template kasus bawaan tanpa error', () => {
    const starter = createStarterCaseTemplate();
    const result = parseAndValidateCase(starter);
    expect(result.ok).toBe(true);
  });

  it('menolak kasus yang memiliki target adegan tidak ada', () => {
    const starter = createStarterCaseTemplate();
    starter.scenes[0].choices[0].nextSceneId = 'TIDAK_ADA';

    const result = parseAndValidateCase(starter);
    expect(result.ok).toBe(false);
  });

  it('membuat slug id yang aman dari judul kasus', () => {
    expect(slugifyCaseId('Kabar Diskon! (Gratis)')).toBe('kabar-diskon-gratis');
  });

  it('menyimpan kasus kustom ke repository dan melacak progresnya', async () => {
    const repo = createDummyRepository({ storage: new MemoryStorage() });
    const starter = createStarterCaseTemplate();

    await repo.saveCustomCase(starter);
    const cases = await repo.listCases();
    expect(cases.some((c) => c.id === starter.id)).toBe(true);

    const progressBefore = await repo.listCaseProgress();
    const entryBefore = progressBefore.find((p) => p.caseId === starter.id);
    expect(entryBefore).toMatchObject({
      status: 'not_started',
      discoveredEndings: 0,
      totalEndings: 2,
    });
  });
});
