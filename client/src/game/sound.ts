class SoundEffects {
  private ctx: AudioContext | null = null;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.12,
    slideTo?: number
  ) {
    const ctx = this.getContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + duration);
    }
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  }

  playJump(muted: boolean) {
    if (muted) return;
    this.playTone(320, 0.14, 'sine', 0.1, 560);
  }

  playCollect(muted: boolean) {
    if (muted) return;
    this.playTone(660, 0.12, 'triangle', 0.12, 990);
    setTimeout(() => this.playTone(990, 0.15, 'sine', 0.1, 1320), 60);
  }

  playCheckpoint(muted: boolean) {
    if (muted) return;
    this.playTone(523.25, 0.12, 'triangle', 0.12);
    setTimeout(() => this.playTone(659.25, 0.12, 'triangle', 0.12), 90);
    setTimeout(() => this.playTone(783.99, 0.2, 'triangle', 0.12), 180);
  }

  playHit(muted: boolean) {
    if (muted) return;
    this.playTone(220, 0.22, 'sawtooth', 0.08, 110);
  }

  playVictory(muted: boolean) {
    if (muted) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      setTimeout(() => this.playTone(n, 0.22, 'triangle', 0.12), i * 110);
    });
  }
}

export const soundFx = new SoundEffects();
