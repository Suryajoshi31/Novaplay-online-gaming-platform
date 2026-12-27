import { RadioMode } from '../types/game';

export type SfxKind =
  | 'click'
  | 'score'
  | 'combo'
  | 'jump'
  | 'shoot'
  | 'hit'
  | 'win'
  | 'gameover'
  | 'levelup';

class ArcadeSoundEngine {
  private ctx: AudioContext | null = null;
  private radioTimer: number | null = null;
  private radioMode: RadioMode = 'off';
  private radioVolume = 0.22;
  private sfxVolume = 0.35;
  private stepIndex = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return null;
      this.ctx = new Ctx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setSfxVolume(vol: number) {
    this.sfxVolume = Math.max(0, Math.min(1, vol));
  }

  public setRadioVolume(vol: number) {
    this.radioVolume = Math.max(0, Math.min(1, vol));
  }

  public playSfx(kind: SfxKind, muted = false) {
    if (muted || this.sfxVolume <= 0.01) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const playTone = (
      freq: number,
      endFreq: number,
      duration: number,
      type: OscillatorType = 'triangle',
      gainPeak = 0.25,
      delay = 0
    ) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + delay);
      if (endFreq !== freq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), now + delay + duration);
      }
      gain.gain.setValueAtTime(0.0001, now + delay);
      gain.gain.linearRampToValueAtTime(gainPeak * this.sfxVolume, now + delay + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + duration + 0.02);
    };

    switch (kind) {
      case 'click':
        playTone(620, 420, 0.05, 'sine', 0.2);
        break;
      case 'score':
        playTone(540, 880, 0.11, 'triangle', 0.28);
        break;
      case 'combo':
        playTone(523, 659, 0.09, 'triangle', 0.25, 0);
        playTone(659, 1046, 0.14, 'triangle', 0.28, 0.07);
        break;
      case 'jump':
        playTone(240, 580, 0.12, 'square', 0.16);
        break;
      case 'shoot':
        playTone(760, 180, 0.09, 'sawtooth', 0.14);
        break;
      case 'hit':
        playTone(170, 55, 0.14, 'sawtooth', 0.28);
        break;
      case 'gameover':
        playTone(340, 260, 0.16, 'sawtooth', 0.22, 0);
        playTone(250, 175, 0.18, 'sawtooth', 0.22, 0.15);
        playTone(170, 90, 0.28, 'sawtooth', 0.24, 0.32);
        break;
      case 'win':
        playTone(523, 523, 0.11, 'triangle', 0.26, 0);
        playTone(659, 659, 0.11, 'triangle', 0.26, 0.1);
        playTone(784, 784, 0.12, 'triangle', 0.26, 0.2);
        playTone(1046, 1046, 0.28, 'triangle', 0.3, 0.31);
        break;
      case 'levelup':
        [440, 554, 659, 880].forEach((f, i) => playTone(f, f * 1.02, 0.14, 'sine', 0.25, i * 0.08));
        break;
    }
  }

  public setRadioMode(mode: RadioMode) {
    this.radioMode = mode;
    if (this.radioTimer !== null) {
      window.clearInterval(this.radioTimer);
      this.radioTimer = null;
    }
    if (mode === 'off') return;
    this.ensureContext();
    this.stepIndex = 0;

    const tempoMs = mode === 'synthwave' ? 220 : mode === 'lofi' ? 420 : 680;
    this.tickRadio();
    this.radioTimer = window.setInterval(() => this.tickRadio(), tempoMs);
  }

  private tickRadio() {
    if (this.radioMode === 'off' || this.radioVolume <= 0.01) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const step = this.stepIndex++;

    const note = (freq: number, dur: number, type: OscillatorType, vol: number, cutoff = 1200) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(cutoff, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol * this.radioVolume, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.04);
    };

    if (this.radioMode === 'synthwave') {
      const bass = [110, 110, 110, 110, 87.31, 87.31, 98, 98];
      const arp = [220, 261.63, 329.63, 392, 440, 392, 329.63, 261.63];
      note(bass[Math.floor(step / 4) % bass.length], 0.2, 'sawtooth', 0.24, 520);
      if (step % 2 === 0) {
        note(arp[step % arp.length], 0.22, 'triangle', 0.16, 1800);
      }
    } else if (this.radioMode === 'lofi') {
      const chords = [
        [261.63, 329.63, 392.0, 493.88], // Cmaj7
        [220.0, 261.63, 329.63, 392.0], // Am7
        [174.61, 220.0, 261.63, 329.63], // Fmaj7
        [196.0, 246.94, 293.66, 392.0], // G6
      ];
      if (step % 4 === 0) {
        const chord = chords[Math.floor(step / 4) % chords.length];
        chord.forEach((f) => note(f, 1.5, 'sine', 0.09, 900));
      }
      if (step % 2 === 1) {
        const melody = [523.25, 493.88, 392, 329.63, 440, 392];
        note(melody[step % melody.length], 0.38, 'triangle', 0.08, 1000);
      }
    } else if (this.radioMode === 'focus') {
      const drones = [196, 246.94, 293.66, 392, 329.63];
      if (step % 2 === 0) {
        note(drones[step % drones.length], 1.4, 'sine', 0.12, 750);
        note(drones[(step + 2) % drones.length] * 0.5, 1.6, 'sine', 0.1, 450);
      }
    }
  }
}

export const soundEngine = new ArcadeSoundEngine();
