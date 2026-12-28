import { describe, expect, it } from 'vitest';
import { CASES } from '@/content/cases';
import { sungaiHitamCase } from '@/content/sungaiHitam';
import { validateReason } from '@/engine/reason';
import { findScene } from '@/engine/storyEngine';
import {
  buildAnsweredTurns,
  buildAutoReason,
  inferCharacterMood,
  rotateChoices,
  splitDialogueText,
} from '@/lib/storyChat';
import type { Answer, Choice } from '@/types/models';

const FALLBACK_REASON = 'Aku memilih balasan ini setelah mempertimbangkan situasi cerita.';

describe('buildAutoReason', () => {
  it.each(CASES.flatMap((storyCase) => storyCase.scenes.flatMap((scene) => scene.choices)))(
    'menghasilkan alasan otomatis yang valid untuk pilihan $id',
    (choice) => {
      const reason = buildAutoReason(choice);
      const validation = validateReason(reason);

      expect(validation.valid).toBe(true);
      expect(reason).toContain(choice.text.trim());
      expect(reason).toBe(reason.trim());
      expect(reason).not.toContain('..');
    },
  );

  it('memakai kalimat cadangan bila teks pilihan terlalu pendek', () => {
    const shortChoice: Choice = {
      id: 'pilihan-singkat',
      text: 'Ya',
      nextSceneId: 'E1',
    };

    expect(buildAutoReason(shortChoice)).toBe(FALLBACK_REASON);
    expect(validateReason(buildAutoReason(shortChoice)).valid).toBe(true);
  });

  it('tidak menggandakan titik dan mengabaikan bagian kosong', () => {
    const choice: Choice = {
      id: 'pilihan-rapi',
      text: '  Periksa sumbernya dulu.  ',
      description: '   ',
      consequence: undefined,
      nextSceneId: 'E1',
    };

    expect(buildAutoReason(choice)).toBe('Periksa sumbernya dulu.');
  });

  it('merangkai beberapa kalimat tanpa titik ganda', () => {
    const choice: Choice = {
      id: 'pilihan-lengkap',
      text: 'Pilih jalan aman.',
      description: 'Aku mempertimbangkan dampaknya bagi warga.',
      consequence: 'Warga tetap tenang.',
      nextSceneId: 'E1',
    };

    expect(buildAutoReason(choice)).toBe(
      'Pilih jalan aman. Aku mempertimbangkan dampaknya bagi warga. Warga tetap tenang.',
    );
  });
});

describe('rotateChoices', () => {
  const choices = sungaiHitamCase.scenes[0].choices;

  it('mempertahankan isi pilihan dan tidak mengubah array asli', () => {
    const snapshot = choices.map((choice) => choice.id);
    const rotated = rotateChoices(choices, 'S1', 1);

    expect(rotated).toHaveLength(choices.length);
    expect([...rotated].map((choice) => choice.id).sort()).toEqual([...snapshot].sort());
    expect(choices.map((choice) => choice.id)).toEqual(snapshot);
  });

  it('deterministik untuk masukan yang sama', () => {
    expect(rotateChoices(choices, 'S3', 2).map((choice) => choice.id)).toEqual(
      rotateChoices(choices, 'S3', 2).map((choice) => choice.id),
    );
  });

  it('menggilir urutan satu langkah setiap giliran', () => {
    for (let step = 1; step <= choices.length * 2; step += 1) {
      const current = rotateChoices(choices, 'S1', step).map((choice) => choice.id);
      const next = rotateChoices(choices, 'S1', step + 1).map((choice) => choice.id);

      expect(next).toEqual([...current.slice(1), current[0]]);
    }
  });

  it('mengembalikan daftar kosong atau satu pilihan apa adanya', () => {
    const single = [choices[0]];

    expect(rotateChoices([], 'S1', 3)).toEqual([]);
    expect(rotateChoices(single, 'S1', 3)).toEqual(single);
  });
});

describe('buildAnsweredTurns', () => {
  function makeAnswer(id: string, sceneId: string, choiceId: string): Answer {
    return {
      id,
      attemptId: 'attempt-1',
      sceneId,
      choiceId,
      reason: 'Alasan otomatis yang cukup panjang untuk validasi.',
      createdAt: '2026-12-28T00:00:00.000Z',
    };
  }

  it('mengurutkan ulang giliran sesuai jawaban dan mencocokkan pilihan', () => {
    const s1 = sungaiHitamCase.scenes[0];
    const s2a = findScene(sungaiHitamCase, 'S2A');
    const answers = [
      makeAnswer('a1', s1.id, s1.choices[0].id),
      makeAnswer('a2', 'S2A', s2a?.choices[1].id ?? ''),
    ];

    const turns = buildAnsweredTurns(sungaiHitamCase, answers);

    expect(turns).toHaveLength(2);
    expect(turns[0].answer.id).toBe('a1');
    expect(turns[0].scene.id).toBe('S1');
    expect(turns[0].choice?.id).toBe(s1.choices[0].id);
    expect(turns[1].answer.id).toBe('a2');
    expect(turns[1].scene.title).toBe(s2a?.title);
    expect(turns[1].choice?.id).toBe(s2a?.choices[1].id);
  });

  it('melewati jawaban yang adegannya tidak ditemukan', () => {
    const s1 = sungaiHitamCase.scenes[0];
    const turns = buildAnsweredTurns(sungaiHitamCase, [
      makeAnswer('hilang', 'TIDAK-ADA', 'x'),
      makeAnswer('valid', s1.id, s1.choices[1].id),
    ]);

    expect(turns.map((turn) => turn.answer.id)).toEqual(['valid']);
  });

  it('mengembalikan daftar kosong bila belum ada jawaban', () => {
    expect(buildAnsweredTurns(sungaiHitamCase, [])).toEqual([]);
  });
});

describe('splitDialogueText', () => {
  it('tidak memecah teks yang sudah singkat', () => {
    expect(splitDialogueText('Halo teman-teman! Apa kabar?', 96)).toEqual([
      'Halo teman-teman! Apa kabar?',
    ]);
  });

  it('tidak memecah tepat setelah singkatan seperti Pak. atau Bu.', () => {
    const chunks = splitDialogueText('Kemarin Pak. Darto sudah bicara dengan Bu. Sinta soal ini.', 120);
    expect(chunks).toHaveLength(1);
    expect(chunks[0]).toContain('Pak. Darto');
    expect(chunks[0]).toContain('Bu. Sinta');
  });

  it('mempertahankan seluruh kata untuk semua narasi dan pesan cerita', () => {
    for (const storyCase of CASES) {
      for (const scene of storyCase.scenes) {
        const chunks = splitDialogueText(scene.content, 96);
        expect(chunks.length).toBeGreaterThanOrEqual(1);
        expect(chunks.join(' ')).toBe(scene.content.replace(/\s+/g, ' ').trim());

        for (const msg of scene.groupMessages ?? []) {
          const msgChunks = splitDialogueText(msg.text, 92);
          expect(msgChunks.length).toBeGreaterThanOrEqual(1);
          expect(msgChunks.join(' ')).toBe(msg.text.replace(/\s+/g, ' ').trim());
        }
      }
    }
  });
});

describe('inferCharacterMood', () => {
  it('mendeteksi ekspresi khawatir, kaget, senang, dan berpikir', () => {
    expect(inferCharacterMood('Aku belum ngerjain sama sekali 😭')).toBe('worried');
    expect(inferCharacterMood('Seriusan?! Kok bisa begitu')).toBe('surprised');
    expect(inferCharacterMood('Asikkk, terima kasih banyak ya!')).toBe('happy');
    expect(inferCharacterMood('Menurutmu langkah apa yang paling tepat?')).toBe('thinking');
    expect(inferCharacterMood('Oke nanti sore kita kumpul.')).toBe('idle');
  });
});
