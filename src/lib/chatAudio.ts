/**
 * Mesin efek suara chat berbasis Web Audio API.
 * Memakai master compressor + noise burst + layering harmonik sehingga
 * suara terdengar nyaring, hangat, bervariasi tiap karakter, dan tetap
 * ringan tanpa perlu file MP3 eksternal.
 */

export const SOUND_STORAGE_KEY = 'thinktrail:sound-enabled';

const SOUND_CHANGE_EVENT = 'thinktrail:sound-change';
const MASTER_VOLUME = 0.85;

let sharedContext: AudioContext | null = null;
let masterGainNode: GainNode | null = null;
let noiseBuffer: AudioBuffer | null = null;

function isBrowser(): boolean {
  return typeof window !== 'undefined';
}

function getAudioGraph(): { ctx: AudioContext; out: AudioNode } | null {
  if (!isBrowser()) return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  try {
    if (!sharedContext) {
      sharedContext = new AudioCtx();

      const compressor = sharedContext.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-16, sharedContext.currentTime);
      compressor.knee.setValueAtTime(18, sharedContext.currentTime);
      compressor.ratio.setValueAtTime(6, sharedContext.currentTime);
      compressor.attack.setValueAtTime(0.004, sharedContext.currentTime);
      compressor.release.setValueAtTime(0.14, sharedContext.currentTime);

      const gain = sharedContext.createGain();
      gain.gain.setValueAtTime(MASTER_VOLUME, sharedContext.currentTime);

      gain.connect(compressor);
      compressor.connect(sharedContext.destination);
      masterGainNode = gain;
    }

    if (sharedContext.state === 'suspended') {
      void sharedContext.resume().catch(() => {
        // Autoplay diblokir sampai ada interaksi pengguna; abaikan dengan tenang.
      });
    }

    return masterGainNode ? { ctx: sharedContext, out: masterGainNode } : null;
  } catch {
    return null;
  }
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
    return noiseBuffer;
  }
  const length = Math.floor(ctx.sampleRate * 0.25);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBuffer = buffer;
  return buffer;
}

function jitter(amount = 0.04): number {
  return 1 + (Math.random() * 2 - 1) * amount;
}

export function isSoundEnabled(): boolean {
  if (!isBrowser()) return false;
  try {
    const raw = window.localStorage.getItem(SOUND_STORAGE_KEY);
    if (raw === null) return true;
    return raw !== 'false';
  } catch {
    return true;
  }
}

export function setSoundEnabled(enabled: boolean): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(SOUND_STORAGE_KEY, enabled ? 'true' : 'false');
    window.dispatchEvent(new CustomEvent<boolean>(SOUND_CHANGE_EVENT, { detail: enabled }));
  } catch {
    // Abaikan kegagalan storage (mis. mode privat ketat).
  }
}

export function subscribeSoundPreference(listener: (enabled: boolean) => void): () => void {
  if (!isBrowser()) return () => {};

  const onCustom = (event: Event) => {
    const custom = event as CustomEvent<boolean>;
    listener(typeof custom.detail === 'boolean' ? custom.detail : isSoundEnabled());
  };
  const onStorage = (event: StorageEvent) => {
    if (event.key === SOUND_STORAGE_KEY) {
      listener(isSoundEnabled());
    }
  };

  window.addEventListener(SOUND_CHANGE_EVENT, onCustom);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(SOUND_CHANGE_EVENT, onCustom);
    window.removeEventListener('storage', onStorage);
  };
}

/** Membuka AudioContext saat interaksi pertama pengguna (mis. klik Mulai/toggle). */
export function unlockAudio(): void {
  if (!isSoundEnabled()) return;
  getAudioGraph();
}

function playTone(params: {
  startFreq: number;
  endFreq?: number;
  duration: number;
  volume: number;
  type?: OscillatorType;
  delay?: number;
  attack?: number;
}): void {
  if (!isSoundEnabled()) return;
  const graph = getAudioGraph();
  if (!graph) return;

  try {
    const { ctx, out } = graph;
    const now = ctx.currentTime + (params.delay ?? 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const attack = params.attack ?? Math.min(0.01, params.duration * 0.2);

    osc.type = params.type ?? 'sine';
    osc.frequency.setValueAtTime(Math.max(40, params.startFreq), now);
    if (params.endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, params.endFreq), now + params.duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(params.volume, now + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + params.duration);

    osc.connect(gain);
    gain.connect(out);

    osc.start(now);
    osc.stop(now + params.duration + 0.025);
  } catch {
    // Jangan ganggu pengalaman membaca jika audio tidak tersedia.
  }
}

function playNoiseBurst(params: {
  duration: number;
  volume: number;
  filterFreq: number;
  endFilterFreq?: number;
  filterType?: BiquadFilterType;
  q?: number;
  delay?: number;
}): void {
  if (!isSoundEnabled()) return;
  const graph = getAudioGraph();
  if (!graph) return;

  try {
    const { ctx, out } = graph;
    const now = ctx.currentTime + (params.delay ?? 0);
    const source = ctx.createBufferSource();
    source.buffer = getNoiseBuffer(ctx);

    const filter = ctx.createBiquadFilter();
    filter.type = params.filterType ?? 'bandpass';
    filter.Q.setValueAtTime(params.q ?? 2.2, now);
    filter.frequency.setValueAtTime(Math.max(120, params.filterFreq), now);
    if (params.endFilterFreq !== undefined) {
      filter.frequency.exponentialRampToValueAtTime(
        Math.max(120, params.endFilterFreq),
        now + params.duration,
      );
    }

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(params.volume, now + Math.min(0.006, params.duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + params.duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(out);

    source.start(now, Math.random() * 0.08, params.duration + 0.02);
  } catch {
    // Abaikan kegagalan buffer noise.
  }
}

/**
 * Ketukan keyboard ponsel/mekanis lembut dengan sedikit variasi acak
 * agar ritme mengetik terdengar hidup dan tidak monoton.
 */
export function playTypingTick(pitchMultiplier = 1): void {
  const variedPitch = pitchMultiplier * jitter(0.11);
  playNoiseBurst({
    duration: 0.032,
    volume: 0.14 * jitter(0.15),
    filterFreq: 1650 * variedPitch,
    filterType: 'bandpass',
    q: 3.4,
  });
  playTone({
    startFreq: 310 * variedPitch,
    endFreq: 145 * variedPitch,
    duration: 0.036,
    volume: 0.08,
    type: 'triangle',
    attack: 0.003,
  });
}

/**
 * Suara bubble chat masuk yang hangat & nyaring.
 * Karakter berbeda punya profil warna nada dan interval yang sedikit berbeda.
 */
export function playMessageIn(pitchMultiplier = 1): void {
  const p = pitchMultiplier * jitter(0.03);
  const base = 420 * p;
  const variant = Math.round(pitchMultiplier * 100) % 3;

  // Lapisan pop utama (bubble sine glide)
  playTone({
    startFreq: base * 0.78,
    endFreq: base * 1.48,
    duration: 0.12,
    volume: 0.24,
    type: 'sine',
    attack: 0.006,
  });

  // Lapisan aksen harmonik yang berbeda tipis per karakter
  if (variant === 0) {
    // Chime naik lembut
    playTone({
      startFreq: base * 1.5,
      endFreq: base * 1.72,
      duration: 0.13,
      volume: 0.14,
      type: 'triangle',
      delay: 0.055,
    });
  } else if (variant === 1) {
    // Dual-pop ceria
    playTone({
      startFreq: base * 1.25,
      endFreq: base * 1.88,
      duration: 0.1,
      volume: 0.15,
      type: 'triangle',
      delay: 0.05,
    });
    playTone({
      startFreq: base * 2.0,
      duration: 0.09,
      volume: 0.08,
      type: 'sine',
      delay: 0.095,
    });
  } else {
    // Marimba pop bulat
    playTone({
      startFreq: base * 1.33,
      duration: 0.14,
      volume: 0.16,
      type: 'triangle',
      delay: 0.045,
    });
    playTone({
      startFreq: base * 2.66,
      duration: 0.06,
      volume: 0.06,
      type: 'sine',
      delay: 0.045,
    });
  }

  // Sedikit klik udara di awal agar terasa "crisp"
  playNoiseBurst({
    duration: 0.025,
    volume: 0.08,
    filterFreq: 2600 * p,
    filterType: 'highpass',
    q: 1.4,
  });
}

/** Suara kirim balasan: whoosh cepat + pop naik yang memuaskan ala aplikasi chat modern. */
export function playMessageOut(): void {
  playNoiseBurst({
    duration: 0.09,
    volume: 0.16,
    filterFreq: 900,
    endFilterFreq: 3600,
    filterType: 'bandpass',
    q: 1.8,
  });
  playTone({
    startFreq: 340,
    endFreq: 760,
    duration: 0.13,
    volume: 0.24,
    type: 'sine',
    attack: 0.005,
  });
  playTone({
    startFreq: 680,
    endFreq: 1020,
    duration: 0.09,
    volume: 0.11,
    type: 'triangle',
    delay: 0.045,
  });
}

/** Bunyi mikro halus saat tanda centang berubah menjadi biru (terbaca). */
export function playReadTick(): void {
  playTone({
    startFreq: 980,
    endFreq: 1180,
    duration: 0.045,
    volume: 0.075,
    type: 'sine',
    attack: 0.004,
  });
  playTone({
    startFreq: 1240,
    endFreq: 1480,
    duration: 0.055,
    volume: 0.075,
    type: 'sine',
    delay: 0.055,
    attack: 0.004,
  });
}

/** Efek cepat saat pengguna melompati animasi mengetik ("Tampilkan semua"). */
export function playSkipBurst(): void {
  [520, 680, 860].forEach((freq, idx) => {
    playTone({
      startFreq: freq,
      endFreq: freq * 1.15,
      duration: 0.06,
      volume: 0.12,
      type: 'triangle',
      delay: idx * 0.032,
    });
  });
}

/** Lonceng dua akor lembut dan bermakna saat kartu dampak pilihan muncul. */
export function playConsequence(): void {
  // Akor pembuka hangat (C5 + G4)
  playTone({
    startFreq: 523.25,
    duration: 0.28,
    volume: 0.17,
    type: 'triangle',
  });
  playTone({
    startFreq: 392.0,
    duration: 0.34,
    volume: 0.15,
    type: 'sine',
    delay: 0.02,
  });
  // Nada gema atas (E5 + A4)
  playTone({
    startFreq: 659.25,
    duration: 0.36,
    volume: 0.14,
    type: 'triangle',
    delay: 0.12,
  });
  playTone({
    startFreq: 1046.5,
    duration: 0.24,
    volume: 0.06,
    type: 'sine',
    delay: 0.12,
  });
}

/**
 * Fanfare penutup cerita yang hangat dan meriah:
 * arpeggio naik lalu akor penuh agar momen selesai terasa berkesan.
 */
export function playEndingChime(): void {
  const melody = [
    { freq: 523.25, delay: 0, dur: 0.2, vol: 0.2 }, // C5
    { freq: 659.25, delay: 0.085, dur: 0.2, vol: 0.2 }, // E5
    { freq: 783.99, delay: 0.17, dur: 0.22, vol: 0.22 }, // G5
    { freq: 1046.5, delay: 0.26, dur: 0.58, vol: 0.24 }, // C6
  ];

  melody.forEach((note) => {
    playTone({
      startFreq: note.freq,
      duration: note.dur,
      volume: note.vol,
      type: 'triangle',
      delay: note.delay,
      attack: 0.008,
    });
    // Harmonik oktaf tipis agar berkilau
    playTone({
      startFreq: note.freq * 0.5,
      duration: note.dur * 0.9,
      volume: note.vol * 0.35,
      type: 'sine',
      delay: note.delay,
      attack: 0.01,
    });
  });

  // Akor penopang lembut saat nada puncak berbunyi
  [659.25, 783.99, 1318.51].forEach((freq) => {
    playTone({
      startFreq: freq,
      duration: 0.52,
      volume: 0.08,
      type: 'sine',
      delay: 0.26,
      attack: 0.02,
    });
  });
}

/** Bunyi klik renyah saat pengguna mengaktifkan suara kembali. */
export function playToggleOn(): void {
  playTone({
    startFreq: 520,
    endFreq: 840,
    duration: 0.1,
    volume: 0.19,
    type: 'sine',
  });
  playTone({
    startFreq: 880,
    endFreq: 1120,
    duration: 0.08,
    volume: 0.1,
    type: 'triangle',
    delay: 0.055,
  });
}

/** Blip suara bicara halus ala game RPG / visual novel saat teks karakter diketik. */
export function playVoiceBlip(pitchMultiplier = 1): void {
  const base = 310 * pitchMultiplier * jitter(0.08);
  playTone({
    startFreq: base,
    endFreq: base * 1.12,
    duration: 0.042,
    volume: 0.085,
    type: 'triangle',
    attack: 0.004,
  });
}

/** Bunyi lembut saat melanjutkan ke baris dialog berikutnya. */
export function playAdvanceTick(): void {
  playTone({
    startFreq: 560,
    endFreq: 720,
    duration: 0.055,
    volume: 0.11,
    type: 'sine',
    attack: 0.004,
  });
}
