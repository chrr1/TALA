import { describe, expect, it } from 'vitest';
import {
  formatChatTimestamp,
  getInterMessagePauseMs,
  getSenderPitch,
  getTypingDurationMs,
} from '@/lib/chatTimeline';

describe('getTypingDurationMs', () => {
  it('membatasi durasi minimum untuk pesan sangat pendek', () => {
    expect(getTypingDurationMs('Ya')).toBeGreaterThanOrEqual(580);
  });

  it('membatasi durasi maksimum agar pesan panjang tidak terasa lambat', () => {
    const longText = 'Halo semuanya! '.repeat(40);
    expect(getTypingDurationMs(longText)).toBeLessThanOrEqual(1150);
  });

  it('lebih lama untuk pesan yang lebih panjang dalam rentang normal', () => {
    expect(getTypingDurationMs('Oke siap, nanti aku cek lagi ya.')).toBeLessThan(
      getTypingDurationMs(
        'Menurutku sebaiknya kita tanya sumber resminya dulu sebelum ikut menyebarkan videonya ke grup warga.',
      ),
    );
  });
});

describe('getInterMessagePauseMs', () => {
  it('lebih singkat bila pengirim yang sama mengirim pesan beruntun', () => {
    expect(getInterMessagePauseMs('Riko', 'Riko')).toBeLessThan(
      getInterMessagePauseMs('Riko', 'Maya'),
    );
  });
});

describe('getSenderPitch', () => {
  it('konsisten untuk nama pengirim yang sama (abaikan spasi/huruf besar)', () => {
    expect(getSenderPitch('Riko')).toBe(getSenderPitch('  riko '));
  });

  it('berada pada rentang nada yang wajar', () => {
    for (const name of ['Riko', 'Maya', 'Pak RT', 'Tala', 'Bu Guru']) {
      const pitch = getSenderPitch(name);
      expect(pitch).toBeGreaterThanOrEqual(0.8);
      expect(pitch).toBeLessThanOrEqual(1.3);
    }
  });
});

describe('formatChatTimestamp', () => {
  it('menghasilkan stempel waktu HH:MM deterministik dan naik antar adegan', () => {
    expect(formatChatTimestamp(1, 0)).toBe('19:02');
    expect(formatChatTimestamp(1, 1)).toBe('19:03');
    expect(formatChatTimestamp(2, 0)).toBe('19:06');
  });

  it('tetap valid ketika nilai input di luar batas', () => {
    expect(formatChatTimestamp(0, -2)).toBe('19:02');
    expect(formatChatTimestamp(500, 10)).toMatch(/^\d{2}:\d{2}$/);
  });
});
