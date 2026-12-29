import { describe, expect, it } from 'vitest';
import { CASES, getCaseById } from '@/content/cases';
import { analyzeStory, getAvailableChoices, resolveChoice, validateStory } from '@/engine/storyEngine';
import type { Case, FlagMap } from '@/types/models';

function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed.length === 0 ? 0 : trimmed.split(/\s+/).length;
}

interface CompletePath {
  choiceIds: string[];
  endingId: string;
  flags: FlagMap;
}

function collectCompletePaths(storyCase: Case): CompletePath[] {
  const paths: CompletePath[] = [];

  const walk = (sceneId: string, flags: FlagMap, choiceIds: string[]): void => {
    for (const choice of getAvailableChoices(storyCase, sceneId, flags)) {
      const result = resolveChoice(storyCase, { sceneId, choiceId: choice.id, flags });
      if (!result.ok) throw new Error(`Pilihan ${choice.id} gagal: ${result.error}`);
      const next = [...choiceIds, choice.id];
      if (result.nextKind === 'ending') {
        paths.push({ choiceIds: next, endingId: result.nextSceneId, flags: result.flags });
      } else {
        walk(result.nextSceneId, result.flags, next);
      }
    }
  };

  walk(storyCase.startSceneId, {}, []);
  return paths;
}

function endingCounts(storyCase: Case): Record<string, number> {
  return collectCompletePaths(storyCase).reduce<Record<string, number>>((acc, path) => {
    acc[path.endingId] = (acc[path.endingId] ?? 0) + 1;
    return acc;
  }, {});
}

const EXPECTED_GRAPH: Record<
  string,
  { paths: number; endings: Record<string, number>; sceneCount: number; endingCount: number }
> = {
  'sungai-hitam-di-desa-kami': {
    paths: 18,
    endings: { E1: 5, E2: 1, E3: 4, E4: 4, E5: 2, E6: 2 },
    sceneCount: 6,
    endingCount: 6,
  },
  'informasi-tanpa-sumber': {
    paths: 9,
    endings: { E1: 2, E2: 4, E3: 3 },
    sceneCount: 5,
    endingCount: 3,
  },
  'dilema-jawaban-tugas': {
    paths: 8,
    endings: { E1: 4, E2: 1, E3: 3 },
    sceneCount: 5,
    endingCount: 3,
  },
  'kancil-dan-kebun-timun': {
    paths: 9,
    endings: { E1: 2, E2: 4, E3: 3 },
    sceneCount: 5,
    endingCount: 3,
  },
  'lomba-hutan-kura-kura-kelinci': {
    paths: 9,
    endings: { E1: 2, E2: 4, E3: 3 },
    sceneCount: 5,
    endingCount: 3,
  },
  'grup-tanpa-rani': {
    paths: 9,
    endings: { E1: 1, E2: 4, E3: 4 },
    sceneCount: 5,
    endingCount: 3,
  },
};

describe('registri kasus', () => {
  it('memuat enam kasus dengan id unik', () => {
    expect(CASES.map((storyCase) => storyCase.id)).toEqual([
      'kancil-dan-kebun-timun',
      'lomba-hutan-kura-kura-kelinci',
      'sungai-hitam-di-desa-kami',
      'informasi-tanpa-sumber',
      'dilema-jawaban-tugas',
      'grup-tanpa-rani',
    ]);
    expect(new Set(CASES.map((storyCase) => storyCase.id)).size).toBe(CASES.length);
    expect(getCaseById('dilema-jawaban-tugas')?.title).toBe('Dilema Jawaban Tugas');
    expect(getCaseById('tidak-ada')).toBeUndefined();
  });

  it.each(CASES.map((storyCase) => [storyCase.id, storyCase] as const))(
    '%s: adegan awal menawarkan tiga pilihan yang menuju S2A, S2B, S2C',
    (_id, storyCase) => {
      const firstChoices = getAvailableChoices(storyCase, storyCase.startSceneId, {});
      expect(firstChoices.map((choice) => choice.nextSceneId)).toEqual(['S2A', 'S2B', 'S2C']);
    },
  );
});

describe.each(CASES.map((storyCase) => [storyCase.id, storyCase] as const))(
  'kasus %s',
  (caseId, storyCase) => {
    const expected = EXPECTED_GRAPH[caseId];

    it('memiliki jumlah adegan dan ending sesuai rancangan', () => {
      expect(storyCase.scenes).toHaveLength(expected.sceneCount);
      expect(storyCase.endings).toHaveLength(expected.endingCount);
    });

    it('lolos validasi struktur tanpa adegan buntu', () => {
      expect(validateStory(storyCase)).toEqual([]);
      expect(analyzeStory(storyCase).deadEnds).toEqual([]);
    });

    it('semua ending dapat dicapai dan semua pilihan pernah terpakai', () => {
      const analysis = analyzeStory(storyCase);
      const paths = collectCompletePaths(storyCase);
      const usedChoices = new Set(paths.flatMap((path) => path.choiceIds));
      const allChoices = storyCase.scenes.flatMap((scene) =>
        scene.choices.map((choice) => choice.id),
      );

      expect([...analysis.reachingPaths.keys()].sort()).toEqual(
        storyCase.endings.map((ending) => ending.id).sort(),
      );
      expect([...usedChoices].sort()).toEqual([...allChoices].sort());
    });

    it('menghasilkan jumlah jalur tuntas dan sebaran ending yang benar', () => {
      expect(collectCompletePaths(storyCase)).toHaveLength(expected.paths);
      expect(endingCounts(storyCase)).toEqual(expected.endings);
    });

    it('semua narasi adegan dan ending 60–100 kata', () => {
      for (const scene of storyCase.scenes) {
        const words = countWords([scene.content, scene.speakerPrompt].filter(Boolean).join(' '));
        expect(words, `${scene.id} memiliki ${words} kata`).toBeGreaterThanOrEqual(60);
        expect(words, `${scene.id} memiliki ${words} kata`).toBeLessThanOrEqual(100);
      }
      for (const ending of storyCase.endings) {
        const words = countWords(ending.content);
        expect(words, `${ending.id} memiliki ${words} kata`).toBeGreaterThanOrEqual(60);
        expect(words, `${ending.id} memiliki ${words} kata`).toBeLessThanOrEqual(100);
      }
    });

    it('tiap ending diakhiri tepat satu pertanyaan renungan', () => {
      for (const ending of storyCase.endings) {
        const question = ending.reflectionQuestion.trim();
        expect(question.length, ending.id).toBeGreaterThan(10);
        expect(question.endsWith('?'), ending.id).toBe(true);
        expect(question.match(/\?/g), ending.id).toHaveLength(1);
      }
    });

    it('setiap pilihan punya teks, konteks, dan konsekuensi', () => {
      for (const scene of storyCase.scenes) {
        for (const choice of scene.choices) {
          expect(choice.text.trim().length, choice.id).toBeGreaterThan(0);
          expect(choice.description?.trim().length ?? 0, choice.id).toBeGreaterThan(0);
          expect(choice.consequence?.trim().length ?? 0, choice.id).toBeGreaterThan(0);
        }
      }
    });
  },
);
