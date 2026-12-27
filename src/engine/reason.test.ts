import { describe, expect, it } from 'vitest';
import { MIN_REASON_LENGTH, validateReason } from '@/engine/reason';

describe('validateReason', () => {
  it('memakai panjang minimal 20 karakter', () => {
    expect(MIN_REASON_LENGTH).toBe(20);
  });

  it('menolak alasan kosong', () => {
    expect(validateReason('')).toMatchObject({ valid: false, length: 0, remaining: 20 });
  });

  it('menolak alasan yang terlalu pendek setelah dipangkas', () => {
    const result = validateReason('   terlalu singkat   ');

    expect(result).toMatchObject({ valid: false, length: 15, remaining: 5 });
    if (result.valid) return;
    expect(result.message).toContain('minimal 20 karakter');
  });

  it('menerima alasan tepat 20 karakter setelah spasi tepi dipangkas', () => {
    const reason = '12345678901234567890';

    expect(reason).toHaveLength(20);
    expect(validateReason(`  ${reason}  `)).toEqual({ valid: true, length: 20 });
  });

  it('tidak menghitung spasi di awal dan akhir sebagai karakter', () => {
    expect(validateReason('        pendek        ').valid).toBe(false);
  });

  it('menerima alasan yang lebih panjang', () => {
    const result = validateReason('Saya memilih ini karena video itu belum diverifikasi.');

    expect(result.valid).toBe(true);
  });
});
