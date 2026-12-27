import { describe, expect, it } from 'vitest';
import { sungaiHitamCase } from '@/content/sungaiHitam';
import {
  analyzeStory,
  applyFlags,
  areConditionsMet,
  evaluateCondition,
  getAvailableChoices,
  resolveChoice,
  validateStory,
} from '@/engine/storyEngine';
import type { Case, FlagMap } from '@/types/models';

interface CompletePath {
  choiceIds: string[];
  endingId: string;
  flags: FlagMap;
}

/** Menelusuri semua jalur tuntas dari adegan awal sampai sebuah ending. */
function collectCompletePaths(storyCase: Case): CompletePath[] {
  const paths: CompletePath[] = [];

  const walk = (sceneId: string, flags: FlagMap, choiceIds: string[]): void => {
    for (const choice of getAvailableChoices(storyCase, sceneId, flags)) {
      const result = resolveChoice(storyCase, { sceneId, choiceId: choice.id, flags });
      if (!result.ok) {
        throw new Error(`Pilihan ${choice.id} gagal diproses: ${result.error}`);
      }

      const nextChoiceIds = [...choiceIds, choice.id];
      if (result.nextKind === 'ending') {
        paths.push({ choiceIds: nextChoiceIds, endingId: result.nextSceneId, flags: result.flags });
      } else {
        walk(result.nextSceneId, result.flags, nextChoiceIds);
      }
    }
  };

  walk(storyCase.startSceneId, {}, []);
  return paths;
}

/** Kasus kecil yang valid untuk menguji validateStory dengan berbagai kerusakan. */
function makeTinyCase(): Case {
  return {
    id: 'kasus-uji',
    title: 'Kasus Uji',
    description: 'Kasus kecil untuk menguji validasi struktur.',
    category: 'Uji',
    coverImage: null,
    status: 'published',
    createdBy: 'uji',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    startSceneId: 'A',
    scenes: [
      {
        id: 'A',
        title: 'Adegan A',
        content: 'Isi adegan A.',
        choices: [{ id: 'a-lanjut', text: 'Lanjut', nextSceneId: 'B' }],
      },
      {
        id: 'B',
        title: 'Adegan B',
        content: 'Isi adegan B.',
        choices: [{ id: 'b-selesai', text: 'Selesai', nextSceneId: 'EA' }],
      },
    ],
    endings: [
      { id: 'EA', title: 'Ending A', content: 'Akhir cerita.', reflectionQuestion: 'Apa?' },
    ],
  };
}

describe('resolveChoice — pilihan awal S1', () => {
  it.each([
    ['s1-sebarkan-video', 'S2A', false],
    ['s1-diam', 'S2B', false],
    ['s1-kumpulkan-bukti', 'S2C', true],
  ] as const)(
    '%s mengarah ke %s dan menyimpan dipercaya=%s',
    (choiceId, nextSceneId, dipercaya) => {
      const result = resolveChoice(sungaiHitamCase, {
        sceneId: 'S1',
        choiceId,
        flags: {},
      });

      expect(result.ok).toBe(true);
      if (!result.ok) return;

      expect(result.nextSceneId).toBe(nextSceneId);
      expect(result.nextKind).toBe('scene');
      expect(result.flags).toEqual({ dipercaya });
    },
  );
});

describe('resolveChoice — masukan tidak valid', () => {
  it('menolak adegan yang tidak dikenal', () => {
    expect(
      resolveChoice(sungaiHitamCase, { sceneId: 'S9', choiceId: 's1-diam', flags: {} }),
    ).toEqual({ ok: false, error: 'scene_not_found' });
  });

  it('menolak pilihan yang bukan milik adegan', () => {
    expect(
      resolveChoice(sungaiHitamCase, { sceneId: 'S1', choiceId: 's2a-desak-tutup', flags: {} }),
    ).toEqual({ ok: false, error: 'choice_not_found' });
  });

  it('menolak pilihan yang syaratnya tidak terpenuhi', () => {
    expect(
      resolveChoice(sungaiHitamCase, {
        sceneId: 'S4',
        choiceId: 's4-bantuan-cicilan-dipercaya',
        flags: { dipercaya: false },
      }),
    ).toEqual({ ok: false, error: 'choice_unavailable' });

    expect(
      resolveChoice(sungaiHitamCase, {
        sceneId: 'S4',
        choiceId: 's4-bantuan-cicilan-tidak-dipercaya',
        flags: { dipercaya: true },
      }),
    ).toEqual({ ok: false, error: 'choice_unavailable' });
  });

  it('menolak pilihan yang tujuannya tidak ada', () => {
    const broken = makeTinyCase();
    broken.scenes[0].choices[0].nextSceneId = 'TIDAK_ADA';

    expect(
      resolveChoice(broken, { sceneId: 'A', choiceId: 'a-lanjut', flags: {} }),
    ).toEqual({ ok: false, error: 'target_not_found' });
  });
});

describe('kondisi dan penanda', () => {
  it('penanda yang belum disimpan dianggap false', () => {
    expect(evaluateCondition({ flag: 'dipercaya', equals: false }, {})).toBe(true);
    expect(evaluateCondition({ flag: 'dipercaya', equals: true }, {})).toBe(false);
    expect(evaluateCondition({ flag: 'dipercaya', equals: true }, { dipercaya: true })).toBe(true);
  });

  it('semua syarat harus terpenuhi', () => {
    expect(areConditionsMet(undefined, {})).toBe(true);
    expect(areConditionsMet([], {})).toBe(true);
    expect(
      areConditionsMet(
        [
          { flag: 'dipercaya', equals: true },
          { flag: 'lain', equals: true },
        ],
        { dipercaya: true },
      ),
    ).toBe(false);
    expect(
      areConditionsMet(
        [
          { flag: 'dipercaya', equals: true },
          { flag: 'lain', equals: true },
        ],
        { dipercaya: true, lain: true },
      ),
    ).toBe(true);
  });

  it('getAvailableChoices menampilkan varian S4 sesuai penanda', () => {
    const saatDipercaya = getAvailableChoices(sungaiHitamCase, 'S4', { dipercaya: true }).map(
      (choice) => choice.id,
    );
    const saatTidakDipercaya = getAvailableChoices(sungaiHitamCase, 'S4', {
      dipercaya: false,
    }).map((choice) => choice.id);

    expect(saatDipercaya).toEqual(['s4-pemilik-menanggung', 's4-bantuan-cicilan-dipercaya']);
    expect(saatTidakDipercaya).toEqual([
      's4-pemilik-menanggung',
      's4-bantuan-cicilan-tidak-dipercaya',
    ]);
  });

  it('applyFlags membuat objek baru tanpa mengubah masukan', () => {
    const awal: FlagMap = { dipercaya: true };
    const hasil = applyFlags(awal, { dipercaya: false });

    expect(hasil).toEqual({ dipercaya: false });
    expect(awal).toEqual({ dipercaya: true });
    expect(hasil).not.toBe(awal);
  });

  it('resolveChoice tidak mengubah objek flags masukan', () => {
    const flags: FlagMap = { dipercaya: true };
    const result = resolveChoice(sungaiHitamCase, {
      sceneId: 'S4',
      choiceId: 's4-bantuan-cicilan-dipercaya',
      flags,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(flags).toEqual({ dipercaya: true });
    expect(result.flags).not.toBe(flags);
    expect(result.flags).toEqual({ dipercaya: true });
  });
});

describe('peta cerita "Sungai Hitam di Desa Kami"', () => {
  it('lolos validasi struktur tanpa masalah', () => {
    expect(validateStory(sungaiHitamCase)).toEqual([]);
  });

  it('tidak memiliki adegan buntu', () => {
    const analysis = analyzeStory(sungaiHitamCase);
    expect(analysis.deadEnds).toEqual([]);
  });

  it('keenam ending dapat dicapai dari adegan awal', () => {
    const analysis = analyzeStory(sungaiHitamCase);
    expect([...analysis.reachingPaths.keys()].sort()).toEqual(['E1', 'E2', 'E3', 'E4', 'E5', 'E6']);
  });

  it('menghasilkan 18 jalur tuntas dengan sebaran ending yang benar', () => {
    const paths = collectCompletePaths(sungaiHitamCase);
    const countByEnding = paths.reduce<Record<string, number>>((acc, path) => {
      acc[path.endingId] = (acc[path.endingId] ?? 0) + 1;
      return acc;
    }, {});

    expect(paths).toHaveLength(18);
    expect(countByEnding).toEqual({ E1: 5, E2: 1, E3: 4, E4: 4, E5: 2, E6: 2 });
  });

  it('setiap pilihan dipakai minimal satu jalur', () => {
    const paths = collectCompletePaths(sungaiHitamCase);
    const usedChoiceIds = new Set(paths.flatMap((path) => path.choiceIds));
    const allChoiceIds = sungaiHitamCase.scenes.flatMap((scene) =>
      scene.choices.map((choice) => choice.id),
    );

    expect([...usedChoiceIds].sort()).toEqual([...allChoiceIds].sort());
  });

  it('hanya jalur dengan dipercaya=true yang berakhir di E5', () => {
    const paths = collectCompletePaths(sungaiHitamCase);
    const keE5 = paths.filter((path) => path.endingId === 'E5');

    expect(keE5.length).toBeGreaterThan(0);
    for (const path of keE5) {
      expect(path.flags.dipercaya).toBe(true);
      expect(path.choiceIds[0]).toBe('s1-kumpulkan-bukti');
      expect(path.choiceIds.at(-1)).toBe('s4-bantuan-cicilan-dipercaya');
    }
  });

  it('hanya jalur dengan dipercaya=false yang berakhir di E6', () => {
    const paths = collectCompletePaths(sungaiHitamCase);
    const keE6 = paths.filter((path) => path.endingId === 'E6');

    expect(keE6.length).toBeGreaterThan(0);
    for (const path of keE6) {
      expect(path.flags.dipercaya).toBe(false);
      expect(path.choiceIds[0]).not.toBe('s1-kumpulkan-bukti');
      expect(path.choiceIds.at(-1)).toBe('s4-bantuan-cicilan-tidak-dipercaya');
    }
  });

  it('E2 hanya dicapai lewat S2B "Tetap diam" dan E1 bisa dicapai dari S2A maupun S3', () => {
    const paths = collectCompletePaths(sungaiHitamCase);

    const keE2 = paths.filter((path) => path.endingId === 'E2');
    expect(keE2).toHaveLength(1);
    expect(keE2[0].choiceIds).toEqual(['s1-diam', 's2b-tetap-diam']);

    const keE1 = paths.filter((path) => path.endingId === 'E1');
    const dariS2A = keE1.filter((path) => path.choiceIds.includes('s2a-desak-tutup'));
    const dariS3 = keE1.filter((path) => path.choiceIds.includes('s3-tutup-pabrik'));
    expect(dariS2A).toHaveLength(1);
    expect(dariS3).toHaveLength(4);
  });
});

describe('validateStory — mendeteksi struktur rusak', () => {
  it('menerima kasus kecil yang valid', () => {
    expect(validateStory(makeTinyCase())).toEqual([]);
  });

  it('melaporkan tujuan pilihan yang tidak ada', () => {
    const broken = makeTinyCase();
    broken.scenes[0].choices[0].nextSceneId = 'HILANG';

    const issues = validateStory(broken);
    expect(issues).toContainEqual(
      expect.objectContaining({ code: 'missing_target', choiceId: 'a-lanjut' }),
    );
  });

  it('melaporkan adegan buntu', () => {
    const broken = makeTinyCase();
    broken.scenes[1].choices = [];

    const issues = validateStory(broken);
    expect(issues).toContainEqual(expect.objectContaining({ code: 'dead_end', sceneId: 'B' }));
    expect(issues).toContainEqual(
      expect.objectContaining({ code: 'unreachable_ending', endingId: 'EA' }),
    );
  });

  it('melaporkan pilihan yang syaratnya tidak pernah bisa terpenuhi', () => {
    const broken = makeTinyCase();
    broken.scenes[1].choices.push({
      id: 'b-terkunci',
      text: 'Terkunci',
      nextSceneId: 'EA',
      conditions: [{ flag: 'kunci', equals: true }],
    });

    const issues = validateStory(broken);
    expect(issues).toContainEqual(
      expect.objectContaining({ code: 'unreachable_choice', choiceId: 'b-terkunci' }),
    );
  });

  it('melaporkan adegan yang tidak dapat dicapai', () => {
    const broken = makeTinyCase();
    broken.scenes.push({
      id: 'C',
      title: 'Adegan C',
      content: 'Tidak ada yang mengarah ke sini.',
      choices: [{ id: 'c-selesai', text: 'Selesai', nextSceneId: 'EA' }],
    });

    const issues = validateStory(broken);
    expect(issues).toContainEqual(expect.objectContaining({ code: 'unreachable_scene', sceneId: 'C' }));
    expect(issues.some((issue) => issue.choiceId === 'c-selesai')).toBe(false);
  });

  it('melaporkan ending yang tidak dapat dicapai', () => {
    const broken = makeTinyCase();
    broken.endings.push({
      id: 'EB',
      title: 'Ending B',
      content: 'Tidak ada pilihan yang mengarah ke sini.',
      reflectionQuestion: 'Apa?',
    });

    const issues = validateStory(broken);
    expect(issues).toContainEqual(
      expect.objectContaining({ code: 'unreachable_ending', endingId: 'EB' }),
    );
  });

  it('melaporkan id ganda', () => {
    const broken = makeTinyCase();
    broken.endings.push({
      id: 'A',
      title: 'Id sama dengan adegan',
      content: 'Id ganda.',
      reflectionQuestion: 'Apa?',
    });

    const issues = validateStory(broken);
    expect(issues).toContainEqual(expect.objectContaining({ code: 'duplicate_id' }));
  });

  it('melaporkan adegan awal yang tidak ada', () => {
    const broken = makeTinyCase();
    broken.startSceneId = 'TIDAK_ADA';

    expect(validateStory(broken).map((issue) => issue.code)).toEqual(['missing_start_scene']);
  });
});
