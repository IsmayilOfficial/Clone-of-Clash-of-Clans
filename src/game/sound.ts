class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  setMuted(muted: boolean) {
    this.muted = muted;
  }

  isMuted(): boolean {
    return this.muted;
  }

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainPeak = 0.08,
    delay = 0
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private noise(duration: number, filterFreq: number, gainPeak = 0.07, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, now);
    filter.Q.setValueAtTime(0.9, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(gainPeak, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start(now);
    source.stop(now + duration + 0.01);
  }

  playTap() {
    this.tone(540, 380, 0.06, 'triangle', 0.045);
  }

  playOpenApp() {
    this.tone(392, 587, 0.14, 'triangle', 0.07);
    this.tone(523, 784, 0.18, 'sine', 0.06, 0.07);
  }

  playCoin() {
    this.tone(987, 1318, 0.11, 'sine', 0.08);
    this.tone(1318, 1568, 0.18, 'triangle', 0.06, 0.07);
  }

  playElixir() {
    this.tone(440, 680, 0.12, 'sine', 0.075);
    this.tone(620, 920, 0.16, 'sine', 0.055, 0.06);
  }

  playBuild() {
    this.tone(150, 72, 0.12, 'square', 0.055);
    this.noise(0.09, 900, 0.05, 0.01);
    this.tone(240, 120, 0.1, 'triangle', 0.05, 0.12);
  }

  playUpgradeComplete() {
    this.tone(523, 523, 0.12, 'triangle', 0.07, 0);
    this.tone(659, 659, 0.12, 'triangle', 0.07, 0.09);
    this.tone(784, 784, 0.14, 'triangle', 0.075, 0.18);
    this.tone(1046, 1046, 0.28, 'sine', 0.085, 0.28);
  }

  playTrain() {
    this.tone(330, 494, 0.1, 'triangle', 0.06);
  }

  playDeploy() {
    this.tone(260, 420, 0.09, 'triangle', 0.065);
  }

  playSword() {
    this.noise(0.08, 2100, 0.032);
    this.tone(320, 180, 0.06, 'sawtooth', 0.02);
  }

  playArrow() {
    this.tone(760, 340, 0.07, 'triangle', 0.026);
  }

  playCannon() {
    this.tone(140, 46, 0.22, 'sine', 0.095);
    this.noise(0.18, 420, 0.065);
  }

  playExplosion() {
    this.noise(0.28, 300, 0.1);
    this.tone(110, 38, 0.3, 'sawtooth', 0.06);
  }

  playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.tone(n, n, i === notes.length - 1 ? 0.55 : 0.16, 'triangle', 0.085, i * 0.12);
    });
  }

  playDefeat() {
    this.tone(311, 277, 0.24, 'sawtooth', 0.055, 0);
    this.tone(261, 196, 0.38, 'sawtooth', 0.05, 0.18);
  }

  playError() {
    this.tone(220, 170, 0.12, 'sawtooth', 0.055);
  }
}

export const sound = new SoundEngine();
