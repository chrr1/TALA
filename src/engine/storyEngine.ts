import type { Case, Choice, ChoiceCondition, Ending, FlagMap, Scene } from '@/types/models';

/**
 * Mesin cerita ThinkTrail.
 *
 * Seluruh fungsi di file ini murni: tidak menyentuh React, localStorage,
 * jaringan, atau jam sistem. Masukan yang sama selalu menghasilkan keluaran
 * yang sama, sehingga mudah diuji dan dipakai ulang oleh repository dummy
 * maupun fungsi database Supabase.
 */

export type ChoiceErrorCode =
  | 'scene_not_found'
  | 'choice_not_found'
  | 'choice_unavailable'
  | 'target_not_found';

export interface ChoiceInput {
  sceneId: string;
  choiceId: string;
  flags: FlagMap;
}

export type ChoiceResult =
  | {
      ok: true;
      choice: Choice;
      nextSceneId: string;
      nextKind: 'scene' | 'ending';
      /** Salinan penanda baru; objek `flags` masukan tidak diubah. */
      flags: FlagMap;
    }
  | {
      ok: false;
      error: ChoiceErrorCode;
    };

export function findScene(storyCase: Case, sceneId: string): Scene | undefined {
  return storyCase.scenes.find((scene) => scene.id === sceneId);
}

export function findEnding(storyCase: Case, endingId: string): Ending | undefined {
  return storyCase.endings.find((ending) => ending.id === endingId);
}

/** Penanda yang belum pernah disimpan dianggap `false`. */
export function evaluateCondition(condition: ChoiceCondition, flags: FlagMap): boolean {
  return (flags[condition.flag] ?? false) === condition.equals;
}

/** Semua syarat harus terpenuhi; tanpa syarat berarti pilihan selalu tersedia. */
export function areConditionsMet(
  conditions: readonly ChoiceCondition[] | undefined,
  flags: FlagMap,
): boolean {
  return (conditions ?? []).every((condition) => evaluateCondition(condition, flags));
}

export function isChoiceAvailable(choice: Choice, flags: FlagMap): boolean {
  return areConditionsMet(choice.conditions, flags);
}

/** Menggabungkan penanda lama dengan penanda baru tanpa mengubah objek masukan. */
export function applyFlags(flags: FlagMap, changes?: FlagMap): FlagMap {
  return { ...flags, ...changes };
}

/** Pilihan yang boleh ditampilkan pada adegan tertentu sesuai penanda saat ini. */
export function getAvailableChoices(storyCase: Case, sceneId: string, flags: FlagMap): Choice[] {
  const scene = findScene(storyCase, sceneId);
  if (!scene) return [];
  return scene.choices.filter((choice) => isChoiceAvailable(choice, flags));
}

/**
 * Inti aturan permainan: pilihan + penanda → adegan berikutnya.
 * Mengembalikan kode kesalahan bila adegan/pilihan tidak valid atau terkunci.
 */
export function resolveChoice(storyCase: Case, input: ChoiceInput): ChoiceResult {
  const scene = findScene(storyCase, input.sceneId);
  if (!scene) {
    return { ok: false, error: 'scene_not_found' };
  }

  const choice = scene.choices.find((item) => item.id === input.choiceId);
  if (!choice) {
    return { ok: false, error: 'choice_not_found' };
  }

  if (!isChoiceAvailable(choice, input.flags)) {
    return { ok: false, error: 'choice_unavailable' };
  }

  const nextKind: 'scene' | 'ending' | null = findScene(storyCase, choice.nextSceneId)
    ? 'scene'
    : findEnding(storyCase, choice.nextSceneId)
      ? 'ending'
      : null;

  if (!nextKind) {
    return { ok: false, error: 'target_not_found' };
  }

  return {
    ok: true,
    choice,
    nextSceneId: choice.nextSceneId,
    nextKind,
    flags: applyFlags(input.flags, choice.setFlags),
  };
}

// ---------------------------------------------------------------------------
// Analisis dan validasi struktur cerita
// ---------------------------------------------------------------------------

export interface StoryStep {
  sceneId: string;
  choiceId: string;
}

export interface StoryPath {
  steps: StoryStep[];
  endingId: string;
  flags: FlagMap;
}

export interface DeadEndState {
  sceneId: string;
  flags: FlagMap;
}

export interface StoryAnalysis {
  reachedScenes: ReadonlySet<string>;
  reachedChoices: ReadonlySet<string>;
  /** Jalur pertama yang mencapai tiap ending, dipakai untuk peta jalur dan test. */
  reachingPaths: ReadonlyMap<string, StoryPath>;
  /** Keadaan adegan yang tidak memiliki pilihan tersisa. */
  deadEnds: DeadEndState[];
}

interface SearchNode {
  sceneId: string;
  flags: FlagMap;
  steps: StoryStep[];
}

function stateKey(sceneId: string, flags: FlagMap): string {
  const sortedFlags = Object.entries(flags).sort(([a], [b]) => a.localeCompare(b));
  return `${sceneId}|${JSON.stringify(sortedFlags)}`;
}

/**
 * Menelusuri semua keadaan (adegan + penanda) yang dapat dicapai dari adegan
 * awal. Karena penanda hanya bernilai boolean, jumlah keadaan selalu berhingga.
 */
export function analyzeStory(storyCase: Case): StoryAnalysis {
  const reachedScenes = new Set<string>();
  const reachedChoices = new Set<string>();
  const reachingPaths = new Map<string, StoryPath>();
  const deadEnds: DeadEndState[] = [];

  if (!findScene(storyCase, storyCase.startSceneId)) {
    return { reachedScenes, reachedChoices, reachingPaths, deadEnds };
  }

  const initialFlags: FlagMap = {};
  const queue: SearchNode[] = [
    { sceneId: storyCase.startSceneId, flags: initialFlags, steps: [] },
  ];
  const visited = new Set<string>([stateKey(storyCase.startSceneId, initialFlags)]);

  while (queue.length > 0) {
    const current = queue.shift();
    if (!current) break;

    reachedScenes.add(current.sceneId);

    const availableChoices = getAvailableChoices(storyCase, current.sceneId, current.flags);
    if (availableChoices.length === 0) {
      deadEnds.push({ sceneId: current.sceneId, flags: { ...current.flags } });
      continue;
    }

    for (const choice of availableChoices) {
      const result = resolveChoice(storyCase, {
        sceneId: current.sceneId,
        choiceId: choice.id,
        flags: current.flags,
      });
      if (!result.ok) continue;

      reachedChoices.add(choice.id);
      const steps = [...current.steps, { sceneId: current.sceneId, choiceId: choice.id }];

      if (result.nextKind === 'ending') {
        if (!reachingPaths.has(result.nextSceneId)) {
          reachingPaths.set(result.nextSceneId, {
            steps,
            endingId: result.nextSceneId,
            flags: { ...result.flags },
          });
        }
        continue;
      }

      const key = stateKey(result.nextSceneId, result.flags);
      if (visited.has(key)) continue;
      visited.add(key);
      queue.push({ sceneId: result.nextSceneId, flags: result.flags, steps });
    }
  }

  return { reachedScenes, reachedChoices, reachingPaths, deadEnds };
}

export type StoryIssueCode =
  | 'duplicate_id'
  | 'missing_start_scene'
  | 'missing_target'
  | 'dead_end'
  | 'unreachable_scene'
  | 'unreachable_choice'
  | 'unreachable_ending';

export interface StoryIssue {
  code: StoryIssueCode;
  /** Pesan berbahasa Indonesia yang bisa ditampilkan di editor/admin. */
  message: string;
  sceneId?: string;
  choiceId?: string;
  endingId?: string;
}

function describeFlags(flags: FlagMap): string {
  const entries = Object.entries(flags);
  if (entries.length === 0) return '';
  const label = entries.map(([name, value]) => `${name}=${String(value)}`).join(', ');
  return ` (penanda: ${label})`;
}

/**
 * Memeriksa struktur kasus dan mengembalikan daftar masalah.
 * Daftar kosong berarti kasus valid: adegan awal ada, semua tujuan pilihan
 * valid, semua adegan/pilihan/ending dapat dicapai, dan tidak ada adegan buntu.
 */
export function validateStory(storyCase: Case): StoryIssue[] {
  const issues: StoryIssue[] = [];

  // 1. Id harus unik di seluruh kasus (adegan, ending, dan pilihan).
  const seenIds = new Map<string, string>();
  const registerId = (id: string, kind: string, extra: Partial<StoryIssue>): void => {
    const previous = seenIds.get(id);
    if (previous) {
      issues.push({
        code: 'duplicate_id',
        message: `Id "${id}" dipakai lebih dari satu kali (${previous} dan ${kind}).`,
        ...extra,
      });
      return;
    }
    seenIds.set(id, kind);
  };

  for (const scene of storyCase.scenes) {
    registerId(scene.id, 'adegan', { sceneId: scene.id });
    for (const choice of scene.choices) {
      registerId(choice.id, 'pilihan', { sceneId: scene.id, choiceId: choice.id });
    }
  }
  for (const ending of storyCase.endings) {
    registerId(ending.id, 'ending', { endingId: ending.id });
  }

  // 2. Adegan awal harus ada; tanpa itu penelusuran tidak bisa dilakukan.
  if (!findScene(storyCase, storyCase.startSceneId)) {
    issues.push({
      code: 'missing_start_scene',
      message: `Adegan awal "${storyCase.startSceneId}" tidak ditemukan.`,
    });
    return issues;
  }

  // 3. Setiap pilihan harus mengarah ke adegan atau ending yang ada.
  const targetExists = (id: string): boolean =>
    Boolean(findScene(storyCase, id) || findEnding(storyCase, id));

  for (const scene of storyCase.scenes) {
    for (const choice of scene.choices) {
      if (!targetExists(choice.nextSceneId)) {
        issues.push({
          code: 'missing_target',
          message: `Pilihan "${choice.id}" di adegan ${scene.id} mengarah ke "${choice.nextSceneId}" yang tidak ada.`,
          sceneId: scene.id,
          choiceId: choice.id,
        });
      }
    }
  }

  // 4. Telusuri seluruh keadaan yang dapat dicapai dari adegan awal.
  const analysis = analyzeStory(storyCase);

  for (const deadEnd of analysis.deadEnds) {
    issues.push({
      code: 'dead_end',
      message: `Adegan ${deadEnd.sceneId} tidak memiliki pilihan yang bisa dipakai${describeFlags(deadEnd.flags)}.`,
      sceneId: deadEnd.sceneId,
    });
  }

  for (const scene of storyCase.scenes) {
    if (analysis.reachedScenes.has(scene.id)) continue;
    issues.push({
      code: 'unreachable_scene',
      message: `Adegan ${scene.id} tidak dapat dicapai dari adegan awal.`,
      sceneId: scene.id,
    });
  }

  for (const ending of storyCase.endings) {
    if (analysis.reachingPaths.has(ending.id)) continue;
    issues.push({
      code: 'unreachable_ending',
      message: `Ending ${ending.id} tidak dapat dicapai dari adegan awal.`,
      endingId: ending.id,
    });
  }

  for (const scene of storyCase.scenes) {
    if (!analysis.reachedScenes.has(scene.id)) continue;
    for (const choice of scene.choices) {
      if (analysis.reachedChoices.has(choice.id)) continue;
      if (!targetExists(choice.nextSceneId)) continue; // sudah dilaporkan sebagai missing_target
      issues.push({
        code: 'unreachable_choice',
        message: `Pilihan "${choice.id}" di adegan ${scene.id} tidak pernah bisa dipakai dari adegan awal.`,
        sceneId: scene.id,
        choiceId: choice.id,
      });
    }
  }

  return issues;
}
