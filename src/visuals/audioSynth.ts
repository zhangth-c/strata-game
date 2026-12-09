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

  public chiselCrit(): void {
    // Crisp metallic chisel ping + micro-fracture snap
    this.tone(1760, 0.09, 'triangle', 0.12, 0, 2349.3);
    this.tone(880, 0.08, 'sine', 0.09, 0.02, 1174.7);
    this.noiseBurst(0.05, 2600, 0.11);
  }

  public rindSpall(): void {
    // Heavy hollow crust-spalling thud + falling gravel crackle
    this.tone(165, 0.13, 'square', 0.12, 0, 72);
    this.noiseBurst(0.11, 780, 0.17);
    this.noiseBurst(0.07, 1950, 0.10, 0.04);
  }

  public flintPing(): void {
    // Glassy high-Q silica conchoidal ring
    this.tone(2093, 0.12, 'sine', 0.12, 0, 1568);
    this.tone(3136, 0.09, 'triangle', 0.08, 0.015);
    this.noiseBurst(0.045, 3400, 0.10);
  }

  public brushScrub(): void {
    // Soft rapid abrasive resin/shale scrub swish
    this.noiseBurst(0.055, 2400, 0.07);
    this.tone(740, 0.045, 'sine', 0.04, 0, 920);
  }

  public vugChime(step = 1): void {
    const notes = [523.25, 659.25, 783.99, 987.77, 1174.66, 1567.98];
    const f = notes[Math.max(0, Math.min(notes.length - 1, step - 1))];
    this.tone(f, 0.14, 'triangle', 0.12, 0, f * 1.02);
    this.tone(f * 2, 0.11, 'sine', 0.07, 0.02);
    this.noiseBurst(0.05, 2100, 0.08);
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

  public rareCrackBuildup(tier: 3 | 4): void {
    const dur = tier === 4 ? 0.88 : 0.68;
    // Deep tectonic sub-bass tremor + rising crystalline resonance sweep
    this.tone(58, dur, 'sawtooth', 0.09, 0, 138);
    this.tone(220, dur, 'sine', 0.09, 0.04, tier === 4 ? 1174.66 : 880);
    // Accelerating micro-fracture ticks along bedding plane
    const ticks = tier === 4 ? [0.08, 0.22, 0.35, 0.46, 0.55, 0.63, 0.70, 0.76, 0.81] : [0.08, 0.22, 0.35, 0.46, 0.55, 0.62];
    ticks.forEach((d, idx) => {
      this.noiseBurst(0.038, 1200 + idx * 240, 0.09, d);
      this.tone(360 + idx * 95, 0.05, 'triangle', 0.07, d);
    });
  }

  public rareCrackShatter(tier: 3 | 4, lith: LithStyle | 'geode' = 'limestone'): void {
    // Heavy rock cleave impact + high crystal burst
    this.noiseBurst(0.24, lith === 'amber' ? 2500 : 720, 0.22, 0);
    this.noiseBurst(0.18, 3200, 0.14, 0.02);
    this.tone(155, 0.26, 'square', 0.12, 0, 48);

    if (tier === 3) {
      // SSR Golden Konservat Fanfare (Maj9 triumphant chime + shimmer)
      const notes = [523.25, 659.25, 783.99, 987.77, 1174.66, 1567.98];
      notes.forEach((f, i) => {
        this.tone(f, 0.38, i % 2 === 0 ? 'triangle' : 'sine', 0.13, 0.04 + i * 0.06);
      });
      [523.25, 783.99, 1174.66, 1567.98].forEach(f => this.tone(f, 0.52, 'triangle', 0.08, 0.42));
    } else {
      // UR Holotype Singularity — Dual-Octave Cathedral Chord + Prismatic Sparkle Cascade!
      this.tone(130.81, 0.75, 'triangle', 0.13, 0.03);
      const cascade = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98, 1975.53, 2093.0];
      cascade.forEach((f, i) => {
        this.tone(f, 0.46, i % 2 === 0 ? 'sine' : 'triangle', 0.13, 0.03 + i * 0.055);
      });
      [523.25, 659.25, 1046.5, 1567.98, 2093.0].forEach(f => this.tone(f, 0.72, 'triangle', 0.09, 0.50));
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
