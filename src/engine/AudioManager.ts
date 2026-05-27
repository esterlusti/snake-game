export interface AudioManager {
  chomp(): void;
  bonus(): void;
  death(): void;
  resume(): void;
}

export class WebAudioManager implements AudioManager {
  private ctx: AudioContext | null = null;

  private ensure(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    return this.ctx;
  }

  resume(): void {
    const ctx = this.ensure();
    if (ctx && ctx.state === "suspended") void ctx.resume();
  }

  private blip(freq: number, durMs: number, type: OscillatorType = "square", gain = 0.08) {
    const ctx = this.ensure();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.value = gain;
    osc.connect(g);
    g.connect(ctx.destination);
    const now = ctx.currentTime;
    g.gain.setValueAtTime(gain, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + durMs / 1000);
    osc.start(now);
    osc.stop(now + durMs / 1000);
  }

  chomp(): void {
    this.blip(660, 80, "square", 0.07);
  }

  bonus(): void {
    this.blip(880, 60, "square", 0.07);
    setTimeout(() => this.blip(1320, 80, "square", 0.06), 60);
  }

  death(): void {
    this.blip(220, 180, "sawtooth", 0.1);
    setTimeout(() => this.blip(110, 260, "sawtooth", 0.08), 160);
  }
}

export class SilentAudio implements AudioManager {
  chomp(): void {}
  bonus(): void {}
  death(): void {}
  resume(): void {}
}
