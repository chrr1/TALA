import type { Case } from '@/types/models';
import { dilemaJawabanTugasCase } from '@/content/dilemaJawabanTugas';
import { grupTanpaRaniCase } from '@/content/grupTanpaRani';
import { informasiTanpaSumberCase } from '@/content/informasiTanpaSumber';
import { kancilDanPakTaniCase } from '@/content/kancilDanPakTani';
import { kuraKuraDanKelinciCase } from '@/content/kuraKuraDanKelinci';
import { sungaiHitamCase } from '@/content/sungaiHitam';

/**
 * Registri kasus bawaan yang sudah diterbitkan.
 * Urutan menentukan urutan tampilan di beranda dan daftar kasus.
 */
export const CASES: readonly Case[] = [
  kancilDanPakTaniCase,
  kuraKuraDanKelinciCase,
  sungaiHitamCase,
  informasiTanpaSumberCase,
  dilemaJawabanTugasCase,
  grupTanpaRaniCase,
];

export function getCaseById(caseId: string): Case | undefined {
  return CASES.find((storyCase) => storyCase.id === caseId);
}
