/**
 * Helper deterministik untuk mengatur ritme percakapan agar terasa hidup
 * seperti aplikasi chat sungguhan tanpa pernah terasa lambat.
 */

const BASE_START_MINUTES = 19 * 60 + 2; // 19:02

/**
 * Menghitung durasi indikator "sedang mengetik..." berdasarkan panjang pesan.
 * Dibatasi agar tetap natural namun tidak membuat pembaca menunggu terlalu lama.
 */
export function getTypingDurationMs(text: string): number {
  const length = text.trim().length;
  const scaled = 480 + Math.round(length * 6.5);
  return Math.max(580, Math.min(1150, scaled));
}

/** Jeda singkat antar pesan beruntun sebelum pengirim berikutnya mulai mengetik. */
export function getInterMessagePauseMs(previousSender: string, nextSender: string): number {
  return previousSender.trim().toLowerCase() === nextSender.trim().toLowerCase() ? 180 : 320;
}

/**
 * Menghasilkan pengali nada audio yang konsisten untuk tiap pengirim
 * sehingga suara pesan masuk dari Riko, Maya, atau Pak RT terasa berbeda tipis.
 */
export function getSenderPitch(name: string): number {
  let hash = 0;
  for (const ch of name.trim().toLowerCase()) {
    hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  }
  const steps = [0.88, 0.96, 1.04, 1.12, 1.2];
  return steps[hash % steps.length];
}

/** Format stempel waktu chat deterministik (HH:MM) berdasarkan urutan adegan dan pesan. */
export function formatChatTimestamp(sceneNumber: number, messageOffset: number): string {
  const safeScene = Math.max(1, Math.floor(sceneNumber));
  const safeOffset = Math.max(0, Math.floor(messageOffset));
  const totalMinutes = (BASE_START_MINUTES + (safeScene - 1) * 4 + safeOffset) % (24 * 60);
  const hours = String(Math.floor(totalMinutes / 60)).padStart(2, '0');
  const minutes = String(totalMinutes % 60).padStart(2, '0');
  return `${hours}:${minutes}`;
}
