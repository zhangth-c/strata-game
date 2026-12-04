import type { LithStyle, RarityTier } from '../data/types.ts';

class SoundEngine {
  private ctx: AudioContext | null = null;
  public muted = false;

  private ensure(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(freq: number, dur: number, type: OscillatorType = 'triangle', gainPeak = 0.12, delay = 0, slideTo?: number): void {
    const ac = this.ensure();
    if (!ac) return;
    const t0 = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(gainPeak, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  private noiseBurst(dur: number, filterFreq: number, gainPeak = 0.14, delay = 0): void {
    const ac = this.ensure();
    if (!ac) return;
    const t0 = ac.currentTime + delay;
    const len = Math.floor(ac.sampleRate * dur);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.35));
    }
    const src = ac.createBufferSource();
    src.buffer = buf;
    const biq = ac.createBiquadFilter();
    biq.type = 'bandpass';
    biq.frequency.value = filterFreq;
    biq.Q.value = 1.8;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(gainPeak, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(biq);
    biq.connect(gain);
    gain.connect(ac.destination);
    src.start(t0);
  }

  public hammerTap(lith: LithStyle | 'geode' = 'limestone'): void {
    if (lith === 'amber' || lith === 'chert') {
      this.tone(1320, 0.07, 'sine', 0.11, 0, 880);
      this.noiseBurst(0.05, 2800, 0.09);
    } else if (lith === 'geode') {
      this.tone(980, 0.12, 'triangle', 0.12, 0, 1420);
      this.noiseBurst(0.06, 2200, 0.08);
    } else {
      this.tone(240, 0.08, 'square', 0.08, 0, 110);
      this.noiseBurst(0.07, 1100, 0.14);
    }
  }

  public splitRock(tier: RarityTier, lith: LithStyle | 'geode' = 'limestone'): void {
    this.noiseBurst(0.16, lith === 'amber' ? 2600 : 850, 0.18);
    this.tone(180, 0.15, 'triangle', 0.14, 0, 65);
    // Tiered reveal fanfare
    if (tier === 0) {
      this.tone(440, 0.14, 'triangle', 0.08, 0.08);
    } else if (tier === 1) {
      this.tone(523.25, 0.16, 'triangle', 0.10, 0.06);
      this.tone(659.25, 0.22, 'triangle', 0.11, 0.15);
    } else if (tier === 2) {
      [523.25, 659.25, 783.99].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.11, 0.06 + i * 0.08));
    } else if (tier === 3) {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, 0.28, 'sine', 0.13, 0.05 + i * 0.075));
    } else {
      // UR Holotype Cathedral Chord + Sparkle Arpeggio
      [523.25, 659.25, 783.99, 987.77, 1318.5, 1567.98].forEach((f, i) =>
        this.tone(f, 0.42, i % 2 ? 'sine' : 'triangle', 0.13, 0.04 + i * 0.065)
      );
    }
  }

  public cellCharge(stepIdx: number): void {
    const scale = [329.6, 369.9, 415.3, 440, 493.8, 554.3, 622.2, 659.2, 739.9, 880];
    this.tone(scale[stepIdx % scale.length], 0.11, 'sine', 0.08);
  }

  public levelUp(isMilestone = false): void {
    // Warm bass foundation + crisp chiptune brass arpeggio + crystal shimmer
    this.tone(220, 0.32, 'square', 0.06, 0, 220);
    const notes = isMilestone
      ? [440, 554.37, 659.25, 880, 1108.73, 1318.51, 1760]
      : [440, 554.37, 659.25, 880, 1108.73];
    notes.forEach((f, i) => {
      this.tone(f, isMilestone ? 0.36 : 0.26, i % 2 === 0 ? 'triangle' : 'sine', 0.12, i * 0.065);
    });
    // Final triumphant chord sustain
    const chordDelay = notes.length * 0.065;
    const chord = isMilestone ? [587.33, 880, 1174.66, 1760] : [440, 659.25, 880, 1318.51];
    chord.forEach(f => this.tone(f, isMilestone ? 0.55 : 0.38, 'triangle', 0.09, chordDelay));
  }

  public nav(): void {
    this.tone(580, 0.045, 'sine', 0.05);
  }
}

export const sfx = new SoundEngine();
