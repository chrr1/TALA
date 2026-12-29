import { describe, expect, it } from 'vitest';
import { createDummyRepository } from '@/data/dummy/dummyRepository';
import { DEMO_CLASS_CODE } from '@/data/dummy/seed';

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

describe('classroom & teacher analytics flow', () => {
  it('guru demo bisa login, melihat kelas contoh, dan membaca analitik + refleksi', async () => {
    const repo = createDummyRepository({ storage: new MemoryStorage() });
    const teacher = await repo.loginDemoTeacher();
    expect(teacher.id).toBe('guru-demo');

    const classes = await repo.listTeacherClasses();
    expect(classes.length).toBeGreaterThanOrEqual(1);

    const analytics = await repo.getClassAnalytics(
      classes[0].classroom.id,
      'sungai-hitam-di-desa-kami',
    );
    expect(analytics.completedStudents).toBe(6);
    expect(analytics.studentReflections).toHaveLength(6);
    expect(analytics.endingDistribution.some((item) => item.count > 0)).toBe(true);
  });

  it('guru bisa buat kelas dengan multiple cerita, lalu siswa bisa join tanpa login', async () => {
    const repo = createDummyRepository({ storage: new MemoryStorage() });
    await repo.loginDemoTeacher();

    const created = await repo.createClass('IX-A Diskusi', [
      'sungai-hitam-di-desa-kami',
      'dilema-jawaban-tugas',
    ]);
    expect(created.assignments).toHaveLength(2);
    expect(created.classroom.joinCode).toMatch(/^TT-/);

    const session = await repo.joinClassByCode(created.classroom.joinCode, 'Nadia');
    expect(session.classId).toBe(created.classroom.id);

    const assignedCases = await repo.listClassCases(session.classId);
    expect(assignedCases.map((c) => c.storyCase.id)).toEqual([
      'sungai-hitam-di-desa-kami',
      'dilema-jawaban-tugas',
    ]);
  });

  it('siswa bisa gabung kelas contoh dengan kode TT-8A42', async () => {
    const repo = createDummyRepository({ storage: new MemoryStorage() });
    const session = await repo.joinClassByCode(DEMO_CLASS_CODE, 'Raka');
    expect(session.joinCode).toBe(DEMO_CLASS_CODE);
  });

  it('menolak akses dashboard guru jika belum login', async () => {
    const repo = createDummyRepository({ storage: new MemoryStorage() });
    await expect(repo.listTeacherClasses()).rejects.toThrow();
  });

  it('melacak status siswa termasuk yang belum mulai', async () => {
    const repo = createDummyRepository({ storage: new MemoryStorage() });
    await repo.loginDemoTeacher();

    const created = await repo.createClass('VIII-C Uji Status', [
      'sungai-hitam-di-desa-kami',
    ]);
    await repo.joinClassByCode(created.classroom.joinCode, 'Budi');
    const analyticsBefore = await repo.getClassAnalytics(
      created.classroom.id,
      'sungai-hitam-di-desa-kami',
    );
    expect(analyticsBefore.studentStatuses).toHaveLength(1);
    expect(analyticsBefore.studentStatuses[0].status).toBe('not_started');
  });
});
