/**
 * Mesin Background Music (BGM) prosedural berbasis Web Audio API.
 * Setiap kasus punya lagu latar berbeda (tangga nada, tempo, dan karakter instrumen)
 * tanpa memerlukan file MP3 eksternal. Tersinkron penuh dengan toggle Suara/Senyap.
 */

import { isSoundEnabled, subscribeSoundPreference } from '@/lib/chatAudio';

interface TrackConfig {
  id: string;
  label: string;
  bpm: number;
  wave: OscillatorType;
  bassWave: OscillatorType;
  melody: number[]; // Hz (0 = istirahat)
  bass: number[]; // Hz per 2 beat
  volume: number;
}

const TRACKS: Record<string, TrackConfig> = {
  'sungai-hitam-di-desa-kami': {
    id: 'sungai-hitam-di-desa-kami',
    label: 'Aliran Desa',
    bpm: 88,
    wave: 'triangle',
    bassWave: 'sine',
    // D Dorian lembut & misterius
    melody: [293.66, 0, 349.23, 392.0, 440.0, 0, 392.0, 329.63, 293.66, 0, 261.63, 293.66, 349.23, 0, 329.63, 0],
    bass: [146.83, 146.83, 130.81, 130.81, 110.0, 110.0, 130.81, 146.83],
    volume: 0.055,
  },
  'kancil-dan-kebun-timun': {
    id: 'kancil-dan-kebun-timun',
    label: 'Sore di Kebun',
    bpm: 104,
    wave: 'triangle',
    bassWave: 'sine',
    // F Pentatonik hangat & ceria ala fabel
    melody: [349.23, 440.0, 523.25, 0, 440.0, 392.0, 349.23, 0, 392.0, 440.0, 523.25, 587.33, 523.25, 0, 440.0, 0],
    bass: [174.61, 174.61, 196.0, 196.0, 130.81, 130.81, 174.61, 174.61],
    volume: 0.055,
  },
  'lomba-hutan-kura-kura-kelinci': {
    id: 'lomba-hutan-kura-kura-kelinci',
    label: 'Semangat Hutan',
    bpm: 122,
    wave: 'square',
    bassWave: 'triangle',
    // C Mayor ringan & lincah ala chiptune lembut
    melody: [523.25, 0, 659.25, 587.33, 523.25, 0, 392.0, 440.0, 493.88, 523.25, 0, 659.25, 783.99, 0, 659.25, 0],
    bass: [130.81, 130.81, 174.61, 174.61, 196.0, 196.0, 130.81, 196.0],
    volume: 0.022,
  },
  'informasi-tanpa-sumber': {
    id: 'informasi-tanpa-sumber',
    label: 'Sinyal Grup',
    bpm: 98,
    wave: 'sine',
    bassWave: 'triangle',
    // A Minor modern & penuh rasa penasaran
    melody: [440.0, 0, 523.25, 493.88, 440.0, 392.0, 329.63, 0, 392.0, 0, 440.0, 523.25, 493.88, 0, 392.0, 0],
    bass: [110.0, 110.0, 130.81, 130.81, 98.0, 98.0, 123.47, 110.0],
    volume: 0.058,
  },
  'dilema-jawaban-tugas': {
    id: 'dilema-jawaban-tugas',
    label: 'Malam Belajar',
    bpm: 76,
    wave: 'sine',
    bassWave: 'sine',
    // G Mayor malam tenang ala kotak musik
    melody: [392.0, 493.88, 587.33, 0, 523.25, 493.88, 440.0, 0, 392.0, 0, 440.0, 493.88, 392.0, 0, 293.66, 0],
    bass: [196.0, 196.0, 164.81, 164.81, 130.81, 130.81, 146.83, 196.0],
    volume: 0.06,
  },
  'grup-tanpa-rani': {
    id: 'grup-tanpa-rani',
    label: 'Lorong Sepi',
    bpm: 82,
    wave: 'triangle',
    bassWave: 'sine',
    // E Minor reflektif & hangat penuh empati
    melody: [329.63, 0, 392.0, 493.88, 440.0, 0, 392.0, 329.63, 293.66, 0, 329.63, 392.0, 329.63, 0, 246.94, 0],
    bass: [164.81, 164.81, 130.81, 130.81, 146.83, 146.83, 123.47, 164.81],
    volume: 0.052,
  },
};

const DEFAULT_TRACK: TrackConfig = {
  id: 'default',
  label: 'Jejak Cerita',
  bpm: 96,
  wave: 'triangle',
  bassWave: 'sine',
  melody: [392.0, 440.0, 523.25, 0, 440.0, 392.0, 329.63, 0, 349.23, 392.0, 440.0, 0, 392.0, 0, 329.63, 0],
  bass: [130.81, 130.81, 146.83, 146.83, 174.61, 174.61, 196.0, 130.81],
  volume: 0.05,
};

export function getBgmLabel(caseId?: string): string {
  if (!caseId) return DEFAULT_TRACK.label;
  return TRACKS[caseId]?.label ?? DEFAULT_TRACK.label;
}

class StoryBgmPlayer {
  private ctx: AudioContext | null = null;
  private bus: GainNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private stepTimer: number | null = null;
  private stepIndex = 0;
  private currentCaseId: string | null = null;
  private calmMode = false;
  private unsubscribePref: (() => void) | null = null;

  private ensureGraph(): { ctx: AudioContext; bus: GainNode } | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    try {
      if (!this.ctx) {
        this.ctx = new AudioCtx();
        const lowpass = this.ctx.createBiquadFilter();
        lowpass.type = 'lowpass';
        lowpass.frequency.setValueAtTime(1600, this.ctx.currentTime);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.0001, this.ctx.currentTime);

        lowpass.connect(gain);
        gain.connect(this.ctx.destination);

        this.filter = lowpass;
        this.bus = gain;
      }

      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }

      return this.bus ? { ctx: this.ctx, bus: this.bus } : null;
    } catch {
      return null;
    }
  }

  private scheduleNote(
    freq: number,
    durationSec: number,
    volume: number,
    wave: OscillatorType,
    attack = 0.02,
  ) {
    if (!this.ctx || !this.filter || freq <= 0) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();

      osc.type = wave;
      osc.frequency.setValueAtTime(freq, now);

      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(volume, now + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

      osc.connect(g);
      g.connect(this.filter);

      osc.start(now);
      osc.stop(now + durationSec + 0.04);
    } catch {
      // Abaikan jika audio context ditutup.
    }
  }

  private getActiveTrack(): TrackConfig {
    if (!this.currentCaseId) return DEFAULT_TRACK;
    return TRACKS[this.currentCaseId] ?? DEFAULT_TRACK;
  }

  private tick = () => {
    if (!isSoundEnabled() || !this.ctx || !this.bus) return;
    const track = this.getActiveTrack();
    const eighthSec = 60 / track.bpm / 2;
    const idx = this.stepIndex % track.melody.length;
    const note = track.melody[idx];
    const volumeScale = this.calmMode ? 0.55 : 1;

    if (note > 0) {
      this.scheduleNote(note, eighthSec * 1.45, track.volume * volumeScale, track.wave, 0.018);
    }

    if (idx % 2 === 0) {
      const bassNote = track.bass[Math.floor(idx / 2) % track.bass.length];
      if (bassNote > 0) {
        this.scheduleNote(
          bassNote,
          eighthSec * 1.9,
          track.volume * 0.85 * volumeScale,
          track.bassWave,
          0.035,
        );
      }
    }

    this.stepIndex += 1;
  };

  /** Membuka/melanjutkan AudioContext BGM secara sinkron saat interaksi pengguna (penting di HP). */
  unlock() {
    if (!isSoundEnabled()) return;
    const graph = this.ensureGraph();
    if (graph && graph.ctx.state === 'suspended') {
      void graph.ctx.resume().catch(() => {});
    }
  }

  start(caseId: string, options?: { calm?: boolean }) {
    this.currentCaseId = caseId;
    this.calmMode = Boolean(options?.calm);

    if (!this.unsubscribePref) {
      this.unsubscribePref = subscribeSoundPreference((enabled) => {
        this.applyVolume(enabled);
      });
    }

    if (!isSoundEnabled()) {
      this.stopTimer();
      return;
    }

    const graph = this.ensureGraph();
    if (!graph) return;

    const track = this.getActiveTrack();
    const intervalMs = Math.round((60 / track.bpm / 2) * 1000);

    this.stopTimer();
    this.stepIndex = 0;

    const now = graph.ctx.currentTime;
    graph.bus.gain.cancelScheduledValues(now);
    graph.bus.gain.setValueAtTime(Math.max(0.0001, graph.bus.gain.value), now);
    graph.bus.gain.linearRampToValueAtTime(1, now + 0.45);

    this.tick();
    this.stepTimer = window.setInterval(this.tick, intervalMs);
  }

  private applyVolume(enabled: boolean) {
    if (!enabled) {
      if (this.ctx && this.bus) {
        const now = this.ctx.currentTime;
        this.bus.gain.cancelScheduledValues(now);
        this.bus.gain.linearRampToValueAtTime(0.0001, now + 0.15);
      }
      this.stopTimer();
      return;
    }
    if (this.currentCaseId) {
      this.start(this.currentCaseId, { calm: this.calmMode });
    }
  }

  private stopTimer() {
    if (this.stepTimer !== null) {
      window.clearInterval(this.stepTimer);
      this.stepTimer = null;
    }
  }

  stop() {
    this.stopTimer();
    if (this.ctx && this.bus) {
      const now = this.ctx.currentTime;
      this.bus.gain.cancelScheduledValues(now);
      this.bus.gain.linearRampToValueAtTime(0.0001, now + 0.25);
    }
    if (this.unsubscribePref) {
      this.unsubscribePref();
      this.unsubscribePref = null;
    }
  }
}

export const storyBgm = new StoryBgmPlayer();
