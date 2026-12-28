import { describe, expect, it } from 'vitest';
import { sungaiHitamCase } from '@/content/sungaiHitam';
import { validateStory } from '@/engine/storyEngine';

function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed.length === 0 ? 0 : trimmed.split(/\s+/).length;
}

describe('data cerita "Sungai Hitam di Desa Kami"', () => {
  it('memiliki 6 adegan (S1, S2A, S2B, S2C, S3, S4) dan 6 ending (E1–E6)', () => {
    expect(sungaiHitamCase.startSceneId).toBe('S1');
    expect(sungaiHitamCase.scenes.map((scene) => scene.id)).toEqual([
      'S1',
      'S2A',
      'S2B',
      'S2C',
      'S3',
      'S4',
    ]);
    expect(sungaiHitamCase.endings.map((ending) => ending.id)).toEqual([
      'E1',
      'E2',
      'E3',
      'E4',
      'E5',
      'E6',
    ]);
  });

  it.each(
    sungaiHitamCase.scenes.map(
      (scene) =>
        [scene.id, [scene.content, scene.speakerPrompt].filter(Boolean).join(' ')] as const,
    ),
  )(
    'narasi adegan %s terdiri dari 60–100 kata',
    (id, content) => {
      const words = countWords(content);
      expect(words, `${id} memiliki ${words} kata`).toBeGreaterThanOrEqual(60);
      expect(words, `${id} memiliki ${words} kata`).toBeLessThanOrEqual(100);
    },
  );

  it.each(sungaiHitamCase.endings.map((ending) => [ending.id, ending.content] as const))(
    'narasi ending %s terdiri dari 60–100 kata',
    (id, content) => {
      const words = countWords(content);
      expect(words, `${id} memiliki ${words} kata`).toBeGreaterThanOrEqual(60);
      expect(words, `${id} memiliki ${words} kata`).toBeLessThanOrEqual(100);
    },
  );

  it('semua judul adegan, judul ending, dan deskripsi kasus terisi', () => {
    expect(sungaiHitamCase.title.trim().length).toBeGreaterThan(0);
    expect(sungaiHitamCase.description.trim().length).toBeGreaterThan(0);

    for (const scene of sungaiHitamCase.scenes) {
      expect(scene.title.trim().length, scene.id).toBeGreaterThan(0);
    }
    for (const ending of sungaiHitamCase.endings) {
      expect(ending.title.trim().length, ending.id).toBeGreaterThan(0);
    }
  });

  it('tiap ending diakhiri tepat satu pertanyaan renungan', () => {
    for (const ending of sungaiHitamCase.endings) {
      const question = ending.reflectionQuestion.trim();
      expect(question.length, ending.id).toBeGreaterThan(10);
      expect(question.endsWith('?'), ending.id).toBe(true);
      expect(question.match(/\?/g), ending.id).toHaveLength(1);
    }
  });

  it('setiap pilihan memiliki teks tindakan, konteks, dan konsekuensi', () => {
    for (const scene of sungaiHitamCase.scenes) {
      for (const choice of scene.choices) {
        expect(choice.text.trim().length, choice.id).toBeGreaterThan(0);
        expect(choice.description?.trim().length ?? 0, choice.id).toBeGreaterThan(0);
        expect(choice.consequence?.trim().length ?? 0, choice.id).toBeGreaterThan(0);
      }
    }
  });

  it('lolos validasi struktur mesin cerita', () => {
    expect(validateStory(sungaiHitamCase)).toEqual([]);
  });
});
