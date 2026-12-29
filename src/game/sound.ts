import type { NotificationTone } from './types';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private musicEnabled = false;
  private musicTimer: number | null = null;
  private musicStep = 0;
  private notificationTone: NotificationTone = 'chime';

  setMuted(muted: boolean) {
    this.muted = muted;
  }

  setNotificationTone(tone: NotificationTone) {
    this.notificationTone = tone;
  }

  setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    if (enabled) {
      this.startMusicLoop();
    } else {
      this.stopMusicLoop();
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private startMusicLoop() {
    if (this.musicTimer !== null || typeof window === 'undefined') return;
    // Gentle medieval D-Dorian harp arpeggio notes (Hz)
    const melody = [
      293.66, 349.23, 440.0, 523.25,
      440.0, 392.0, 349.23, 329.63,
      293.66, 440.0, 587.33, 523.25,
      440.0, 349.23, 329.63, 293.66,
    ];
    const bass = [146.83, 146.83, 130.81, 110.0];

    this.musicTimer = window.setInterval(() => {
      if (!this.musicEnabled || this.muted) return;
      const ctx = this.ctx;
      if (!ctx || ctx.state !== 'running') return;

      const now = ctx.currentTime;
      const note = melody[this.musicStep % melody.length];

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(note, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.018, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.7);

      if (this.musicStep % 4 === 0) {
        const bNote = bass[Math.floor(this.musicStep / 4) % bass.length];
        const bOsc = ctx.createOscillator();
        const bGain = ctx.createGain();
        bOsc.type = 'sine';
        bOsc.frequency.setValueAtTime(bNote, now);
        bGain.gain.setValueAtTime(0.0001, now);
        bGain.gain.linearRampToValueAtTime(0.022, now + 0.08);
        bGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.5);
        bOsc.connect(bGain);
        bGain.connect(ctx.destination);
        bOsc.start(now);
        bOsc.stop(now + 1.6);
      }

      this.musicStep += 1;
    }, 520);
  }

  private stopMusicLoop() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private tone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainPeak = 0.08,
    delay = 0
  ) {
    if (this.muted) return;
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
    if (this.muted) return;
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

  playGem() {
    this.tone(1046, 1568, 0.14, 'sine', 0.085);
    this.tone(1318, 2093, 0.22, 'triangle', 0.07, 0.06);
  }

  playRewardClaim(kind: 'gems' | 'magic_item' | 'skin' | 'resource' | 'bundle' = 'resource') {
    if (kind === 'skin') {
      this.tone(523.25, 523.25, 0.12, 'triangle', 0.08, 0);
      this.tone(659.25, 659.25, 0.13, 'triangle', 0.08, 0.07);
      this.tone(783.99, 783.99, 0.14, 'triangle', 0.085, 0.14);
      this.tone(1046.5, 1318.5, 0.28, 'sine', 0.095, 0.21);
      this.tone(1567.98, 2093, 0.26, 'sine', 0.06, 0.26);
      return;
    }
    if (kind === 'magic_item') {
      this.tone(659.25, 987.77, 0.14, 'sine', 0.075, 0);
      this.tone(880, 1318.5, 0.16, 'triangle', 0.07, 0.06);
      this.tone(1174.66, 1760, 0.24, 'sine', 0.065, 0.12);
      return;
    }
    if (kind === 'bundle') {
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      notes.forEach((n, idx) => {
        this.tone(n, n * 1.01, idx === notes.length - 1 ? 0.42 : 0.14, idx % 2 === 0 ? 'triangle' : 'sine', 0.08, idx * 0.075);
      });
      return;
    }
    if (kind === 'gems') {
      this.tone(1046.5, 1567.98, 0.13, 'sine', 0.085, 0);
      this.tone(1318.5, 2093, 0.22, 'triangle', 0.075, 0.06);
      this.tone(1567.98, 2637.02, 0.24, 'sine', 0.055, 0.11);
      return;
    }
    this.tone(783.99, 1046.5, 0.12, 'triangle', 0.075, 0);
    this.tone(1046.5, 1318.5, 0.18, 'sine', 0.07, 0.06);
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

  playUpgradeDone() {
    this.playUpgradeComplete();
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

  playMortar() {
    this.tone(110, 36, 0.32, 'sine', 0.11);
    this.noise(0.28, 260, 0.085);
  }

  playFireball() {
    this.noise(0.14, 1200, 0.045);
    this.tone(420, 180, 0.14, 'sawtooth', 0.035);
  }

  playSpellHeal() {
    this.tone(523, 784, 0.28, 'sine', 0.07);
    this.tone(659, 1046, 0.32, 'triangle', 0.055, 0.08);
  }

  playSpellRage() {
    this.tone(190, 420, 0.34, 'sawtooth', 0.055);
    this.tone(285, 620, 0.34, 'triangle', 0.05, 0.05);
  }

  playLightning() {
    this.noise(0.32, 3200, 0.11);
    this.tone(180, 42, 0.35, 'sawtooth', 0.08, 0.04);
  }

  playKingAbility() {
    this.tone(160, 320, 0.22, 'sawtooth', 0.085);
    this.tone(320, 640, 0.35, 'triangle', 0.08, 0.12);
    this.noise(0.18, 900, 0.055, 0.06);
  }

  playQueenAbility() {
    this.tone(620, 980, 0.22, 'sine', 0.075);
    this.tone(880, 1320, 0.34, 'triangle', 0.065, 0.07);
    this.noise(0.24, 2800, 0.04, 0.02);
  }

  playAirDefense() {
    this.noise(0.14, 1800, 0.055);
    this.tone(520, 140, 0.22, 'sawtooth', 0.05, 0.03);
  }

  playWizardSplash() {
    this.tone(680, 260, 0.14, 'triangle', 0.05);
    this.noise(0.11, 2200, 0.04, 0.02);
  }

  playAirSweeper() {
    this.noise(0.28, 760, 0.085);
    this.tone(290, 115, 0.26, 'sine', 0.045);
  }

  playInfernoBeam() {
    this.tone(210, 390, 0.16, 'sawtooth', 0.04);
    this.noise(0.12, 1600, 0.032);
  }

  playXBowBolt() {
    this.tone(920, 480, 0.055, 'triangle', 0.025);
  }

  playValkyrieSpin() {
    this.noise(0.12, 2400, 0.05);
    this.tone(360, 190, 0.11, 'sawtooth', 0.04);
  }

  playEagleArtillery() {
    this.tone(180, 48, 0.34, 'sawtooth', 0.09);
    this.noise(0.28, 520, 0.095, 0.04);
    this.tone(740, 260, 0.22, 'sine', 0.045, 0.02);
  }

  playJumpSpell() {
    this.tone(330, 660, 0.2, 'sine', 0.055);
    this.tone(440, 880, 0.18, 'triangle', 0.045, 0.05);
  }

  playHasteSpell() {
    this.tone(520, 1040, 0.18, 'triangle', 0.05);
    this.noise(0.14, 2800, 0.04);
  }

  playClanCastlePop() {
    this.tone(330, 494, 0.16, 'triangle', 0.065);
    this.tone(494, 659, 0.24, 'triangle', 0.07, 0.07);
  }

  playPekkaSwing() {
    this.tone(190, 58, 0.2, 'sawtooth', 0.075);
    this.noise(0.1, 1400, 0.045, 0.01);
  }

  playHogJump() {
    this.tone(240, 520, 0.1, 'triangle', 0.045);
  }

  playThunder() {
    this.noise(0.55, 220, 0.085);
    this.tone(95, 40, 0.65, 'sine', 0.06, 0.05);
  }

  playTeslaZap() {
    this.noise(0.09, 3600, 0.055);
    this.tone(1180, 420, 0.11, 'sawtooth', 0.042);
  }

  playWardenAbility() {
    this.tone(392, 587, 0.35, 'triangle', 0.08, 0);
    this.tone(523.25, 783.99, 0.42, 'sine', 0.075, 0.06);
    this.tone(659.25, 1046.5, 0.5, 'sine', 0.06, 0.12);
  }

  playChampionAbility() {
    this.tone(440, 880, 0.16, 'triangle', 0.08, 0);
    this.tone(659.25, 1318.5, 0.22, 'sine', 0.075, 0.07);
    this.tone(987.77, 1567.98, 0.26, 'triangle', 0.065, 0.15);
    this.noise(0.14, 2400, 0.05, 0.04);
  }

  playScattershot() {
    this.tone(135, 42, 0.28, 'sawtooth', 0.095);
    this.noise(0.24, 520, 0.09, 0.02);
    this.tone(380, 180, 0.16, 'triangle', 0.05, 0.04);
  }

  playExplosion() {
    this.noise(0.28, 300, 0.1);
    this.tone(110, 38, 0.3, 'sawtooth', 0.06);
  }

  playSwarmSpawn() {
    this.tone(420, 680, 0.14, 'triangle', 0.055, 0);
    this.tone(560, 880, 0.12, 'sine', 0.045, 0.05);
    this.noise(0.12, 2200, 0.035, 0.02);
  }

  playHammerSlam() {
    this.tone(180, 48, 0.28, 'sawtooth', 0.085);
    this.tone(720, 260, 0.18, 'triangle', 0.055, 0.02);
    this.noise(0.22, 1800, 0.075, 0.01);
  }

  playNotification(overrideTone?: NotificationTone) {
    const tone = overrideTone ?? this.notificationTone;
    if (tone === 'silent') return;
    if (tone === 'bell') {
      this.tone(784, 784, 0.26, 'sine', 0.06, 0);
      this.tone(1046.5, 1046.5, 0.34, 'triangle', 0.048, 0.09);
      return;
    }
    if (tone === 'crystal') {
      this.tone(1046.5, 1318.5, 0.14, 'sine', 0.05, 0);
      this.tone(1318.5, 1568, 0.16, 'sine', 0.045, 0.07);
      this.tone(1568, 2093, 0.22, 'triangle', 0.038, 0.14);
      return;
    }
    if (tone === 'radar') {
      this.tone(920, 920, 0.1, 'square', 0.028, 0);
      this.tone(920, 920, 0.1, 'square', 0.028, 0.14);
      this.tone(1240, 1240, 0.14, 'triangle', 0.04, 0.28);
      return;
    }
    // default 'chime'
    this.tone(659, 880, 0.12, 'sine', 0.05);
    this.tone(880, 1175, 0.16, 'sine', 0.04, 0.08);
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
