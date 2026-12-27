/** Panjang minimal alasan siswa, dihitung setelah spasi awal/akhir dipangkas. */
export const MIN_REASON_LENGTH = 20;

export type ReasonValidation =
  | { valid: true; length: number }
  | { valid: false; length: number; remaining: number; message: string };

/**
 * Aturan alasan wajib yang sama untuk semua pilihan.
 * Fungsi murni agar bisa dipakai form siswa maupun validasi di sisi lain.
 */
export function validateReason(rawReason: string): ReasonValidation {
  const reason = rawReason.trim();
  const length = reason.length;

  if (length >= MIN_REASON_LENGTH) {
    return { valid: true, length };
  }

  const remaining = MIN_REASON_LENGTH - length;
  return {
    valid: false,
    length,
    remaining,
    message: `Alasan minimal ${MIN_REASON_LENGTH} karakter. Kurang ${remaining} karakter lagi.`,
  };
}
