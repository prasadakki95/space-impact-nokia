export type SoundName =
  | 'shoot'
  | 'enemyHit'
  | 'playerHit'
  | 'powerUp'
  | 'levelClear'
  | 'gameOver'
  | 'bossAppear';

/**
 * All audio is synthesized with the Web Audio API — no audio files.
 * The AudioContext is created lazily on the first play() call so it is
 * always unlocked by a user gesture.
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  muted = false;

  private getCtx(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      this.ctx = new Ctor();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType,
    startOffset = 0,
    volume = 0.12,
    freqEnd?: number,
  ): void {
    const ctx = this.getCtx();
    if (!ctx) return;
    const t0 = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (freqEnd !== undefined) {
      osc.frequency.linearRampToValueAtTime(freqEnd, t0 + duration);
    }
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  play(name: SoundName): void {
    if (this.muted) return;
    switch (name) {
      case 'shoot':
        this.tone(880, 0.05, 'square', 0, 0.06);
        break;
      case 'enemyHit':
        this.tone(220, 0.1, 'sawtooth');
        break;
      case 'playerHit':
        this.tone(110, 0.3, 'sawtooth', 0, 0.16);
        break;
      case 'powerUp':
        this.tone(660, 0.2, 'sine', 0, 0.14, 880);
        break;
      case 'levelClear':
        [440, 550, 660, 880].forEach((f, i) => this.tone(f, 0.12, 'square', i * 0.13));
        break;
      case 'gameOver':
        [440, 330, 220, 110].forEach((f, i) => this.tone(f, 0.2, 'sawtooth', i * 0.18));
        break;
      case 'bossAppear':
        this.tone(55, 0.5, 'square', 0, 0.2);
        break;
    }
  }
}

export const sound = new SoundEngine();
