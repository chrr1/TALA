import { findScene } from '@/engine/storyEngine';
import type { Answer, Case, Choice, Scene } from '@/types/models';

export interface AnsweredTurn {
  answer: Answer;
  scene: Scene;
  choice: Choice | undefined;
}

/** Menyusun ulang giliran yang sudah dijawab untuk riwayat obrolan. */
export function buildAnsweredTurns(storyCase: Case, answers: Answer[]): AnsweredTurn[] {
  return answers.flatMap((answer) => {
    const scene = findScene(storyCase, answer.sceneId);
    if (!scene) return [];
    const choice = scene.choices.find((item) => item.id === answer.choiceId);
    return [{ answer, scene, choice }];
  });
}

/**
 * Teks pengganti alasan pada kontrak repository.
 * UI kini hanya meminta siswa memilih balasan; alasan otomatis dirangkai dari
 * teks pilihan dan konteksnya agar kontrak penyimpanan tetap terpenuhi.
 */
export function buildAutoReason(choice: Choice): string {
  const parts = [choice.text, choice.description, choice.consequence]
    .map((part) => part?.trim().replace(/\.+$/, '') ?? '')
    .filter((part) => part.length > 0);

  const base = parts.join('. ');
  const withEnding = /[.!?]$/.test(base) ? base : `${base}.`;
  const fallback = 'Aku memilih balasan ini setelah mempertimbangkan situasi cerita.';

  return withEnding.length >= 20 ? withEnding : fallback;
}

/**
 * Menggilir urutan pilihan secara deterministik tiap adegan agar siswa tidak
 * selalu melihat pilihan yang sama di posisi pertama. Isi pilihan tetap sama.
 */
export function rotateChoices(choices: Choice[], sceneId: string, stepNumber: number): Choice[] {
  if (choices.length <= 1) return choices;

  let hash = 0;
  for (const char of sceneId) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  }
  const offset = (hash + Math.max(0, stepNumber - 1)) % choices.length;

  return [...choices.slice(offset), ...choices.slice(0, offset)];
}
