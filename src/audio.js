// Retro audio: tiny WebAudio synth for sound effects and looping 16-bit-style music.
// No audio files needed. Everything is generated from oscillators and noise.

const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);

function makeTrack(bpm, chords, lead, options = {}) {
  const steps = [];
  const arpPattern = options.arp || [0, 1, 2, 3, 2, 1, 2, 1];
  const bassPattern = options.bass || [0, 0, 0, 0, 1, 0, 0, 0]; // 0: root-12, 1: fifth below
  for (let bar = 0; bar < 8; bar++) {
    const ch = chords[bar];
    const r = ch[0];
    for (let s = 0; s < 8; s++) {
      const root = r - 12;
      let bass = 0;
      if (bassPattern[s] === 1) bass = root + 7;
      else if (bassPattern[s] === 2) bass = 0;
      else bass = s % 2 === 0 && options.bassSparse ? 0 : root;
      const arpOn = options.arpSparse ? [0, 0, 1, 0, 1, 0, 1, 0][s] === 1 : true;
      const arp = arpOn ? ch[arpPattern[s]] + (options.arpOctave ?? 0) : 0;
      const l = lead[bar][s] || 0;
      const hit = options.perc ? options.perc[s] : 0;
      steps.push({ bass, arp, lead: l, perc: hit });
    }
  }
  return {
    bpm,
    stepDur: 60 / bpm / 2,
    steps,
    gain: Object.assign({ bass: 0.085, arp: 0.03, lead: 0.052, hat: 0.012, kick: 0.045 }, options.gain || {}),
  };
}

const TRACKS = {};

// Overworld: G major, bright and wandering.
TRACKS.overworld = makeTrack(
  112,
  [[55, 59, 62, 67], [52, 55, 59, 64], [48, 52, 55, 60], [50, 54, 57, 62], [55, 59, 62, 67], [47, 50, 54, 59], [48, 52, 55, 60], [50, 54, 57, 62]],
  [
    [74, 0, 71, 74, 76, 74, 71, 0],
    [76, 0, 79, 76, 74, 71, 0, 67],
    [76, 0, 79, 76, 79, 81, 79, 0],
    [78, 0, 74, 76, 74, 69, 0, 0],
    [74, 0, 71, 74, 79, 78, 79, 0],
    [71, 0, 74, 78, 74, 71, 69, 71],
    [72, 0, 76, 79, 76, 79, 81, 0],
    [78, 76, 74, 0, 69, 0, 74, 0],
  ],
  { perc: ['k', 0, 'h', 0, 'k', 0, 'h', 0] }
);

// Title: same tune, slower and softer, no drums.
TRACKS.title = makeTrack(
  92,
  [[55, 59, 62, 67], [52, 55, 59, 64], [48, 52, 55, 60], [50, 54, 57, 62], [55, 59, 62, 67], [47, 50, 54, 59], [48, 52, 55, 60], [50, 54, 57, 62]],
  [
    [74, 0, 0, 71, 74, 0, 76, 0],
    [76, 0, 79, 0, 76, 74, 0, 0],
    [76, 0, 0, 79, 76, 0, 79, 81],
    [78, 0, 74, 0, 76, 0, 74, 0],
    [74, 0, 71, 0, 74, 0, 79, 78],
    [71, 0, 0, 74, 78, 0, 74, 0],
    [72, 0, 76, 0, 79, 0, 76, 81],
    [78, 0, 76, 0, 74, 0, 0, 0],
  ],
  {
    arp: [0, 1, 2, 3, 2, 1, 2, 1],
    bassSparse: true,
    gain: { bass: 0.07, arp: 0.03, lead: 0.045 },
  }
);

// Sunken Vault: A minor, darker and sparser.
TRACKS.dungeon = makeTrack(
  96,
  [[57, 60, 64, 69], [53, 57, 60, 65], [50, 53, 57, 62], [52, 56, 59, 64], [57, 60, 64, 69], [48, 52, 55, 60], [50, 53, 57, 62], [52, 56, 59, 64]],
  [
    [76, 0, 72, 0, 71, 0, 69, 0],
    [69, 0, 72, 0, 77, 0, 76, 0],
    [74, 0, 77, 0, 74, 0, 72, 0],
    [71, 0, 0, 76, 0, 74, 0, 71],
    [76, 0, 79, 0, 76, 0, 74, 0],
    [72, 0, 76, 0, 79, 0, 76, 0],
    [74, 0, 72, 0, 69, 0, 74, 0],
    [76, 0, 74, 0, 71, 0, 68, 0],
  ],
  {
    arp: [0, 2, 1, 3, 2, 1, 2, 3],
    arpSparse: true,
    bassSparse: true,
    gain: { bass: 0.09, arp: 0.028, lead: 0.048 },
  }
);

export class AudioSys {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    try { this.enabled = localStorage.getItem('emberleaf-sound') !== '0'; } catch (e) { /* ignore */ }
    this.unlocked = false;
    this.trackName = 'title';
    this.musicTimer = null;
    this.stepIndex = 0;
    this.nextTime = 0;
    this.sfxGain = null;
    this.musicGain = null;
    this.noiseBuf = null;
  }

  unlock() {
    if (this.unlocked && this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.9;
      this.musicGain.connect(this.ctx.destination);
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.9;
      this.sfxGain.connect(this.ctx.destination);
      // one second of white noise, reused by all noise effects
      const len = Math.floor(this.ctx.sampleRate * 1.0);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      this.noiseBuf = buf;
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      this.unlocked = true;
      if (this.enabled) this._startCurrent();
    } catch (e) {
      this.ctx = null;
    }
  }

  setEnabled(on) {
    this.enabled = !!on;
    try { localStorage.setItem('emberleaf-sound', this.enabled ? '1' : '0'); } catch (e) { /* ignore */ }
    if (!this.enabled) {
      this._stopMusic();
    } else {
      this.unlock();
      this._startCurrent();
    }
  }

  toggle() {
    this.setEnabled(!this.enabled);
    return this.enabled;
  }

  playMusic(name) {
    if (!TRACKS[name]) name = 'overworld';
    this.trackName = name;
    if (!this.enabled) return;
    if (!this.ctx) { this.unlock(); return; }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    this._startCurrent();
  }

  _startCurrent() {
    if (!this.enabled || !this.ctx) return;
    this._stopMusic();
    const tr = TRACKS[this.trackName] || TRACKS.overworld;
    this.stepIndex = 0;
    this.nextTime = this.ctx.currentTime + 0.09;
    this.musicTimer = setInterval(() => this._tick(), 55);
  }

  _stopMusic() {
    if (this.musicTimer) { clearInterval(this.musicTimer); this.musicTimer = null; }
  }

  _tick() {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const tr = TRACKS[this.trackName] || TRACKS.overworld;
    if (this.nextTime < this.ctx.currentTime - 0.35) this.nextTime = this.ctx.currentTime + 0.06;
    let guard = 0;
    while (this.nextTime < this.ctx.currentTime + 0.16 && guard++ < 8) {
      this._scheduleStep(tr, tr.steps[this.stepIndex % tr.steps.length], this.nextTime);
      this.nextTime += tr.stepDur;
      this.stepIndex++;
    }
  }

  _scheduleStep(tr, step, t) {
    const d = tr.stepDur;
    // bass: warm triangle, slightly held
    if (step.bass) this._tone(midi(step.bass), t, 0.05, 'triangle', Math.min(0.22, d * 1.7), tr.gain.bass, this.musicGain);
    // arp: soft square plucks
    if (step.arp) this._tone(midi(step.arp), t, 0.035, 'square', Math.min(0.12, d * 0.8), tr.gain.arp, this.musicGain);
    // lead: glassy square with a touch of vibrato
    if (step.lead) this._tone(midi(step.lead), t, 0.06, 'square', Math.min(0.3, d * 1.65), tr.gain.lead, this.musicGain, true);
    // percussion
    if (step.perc === 'h') this._noise(t, 0.035, 0.008, 'highpass', 6000, tr.gain.hat, this.musicGain);
    else if (step.perc === 'k') this._sine(midi(36), t, 0.09, 0.045, tr.gain.kick, this.musicGain);
  }

  _tone(freq, t, _dur, type, when, gain, dest = null, opt = null) {
    if (!this.ctx) return;
    try {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, t);
      // opt is either a numeric end frequency (pitch sweep) or true (vibrato)
      const freqEnd = typeof opt === 'number' ? opt : null;
      if (freqEnd) o.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t + when);
      if (opt === true) {
        const lfo = this.ctx.createOscillator();
        const lg = this.ctx.createGain();
        lfo.frequency.value = 5.2;
        lg.gain.value = freq * 0.006;
        lfo.connect(lg); lg.connect(o.frequency);
        lfo.start(t); lfo.stop(t + when + 0.05);
      }
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0003, gain), t + 0.012);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain * 0.72), t + when * 0.55);
      g.gain.exponentialRampToValueAtTime(0.0001, t + when);
      o.connect(g); g.connect(dest || this.sfxGain);
      o.start(t); o.stop(t + when + 0.04);
    } catch (e) { /* ignore */ }
  }

  _sine(freqStart, t, dur, gain, gainScale = 1, dest = null) {
    if (!this.ctx) return;
    try {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(freqStart, t);
      o.frequency.exponentialRampToValueAtTime(Math.max(20, freqStart * 0.55), t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0003, gain), t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(dest || this.sfxGain);
      o.start(t); o.stop(t + dur + 0.03);
    } catch (e) { /* ignore */ }
  }

  _noise(t, dur, gain, filterType = 'highpass', freq = 2000, gainScale = 1, dest = null, freqEnd = null) {
    if (!this.ctx || !this.noiseBuf) return;
    try {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const f = this.ctx.createBiquadFilter();
      f.type = filterType;
      f.frequency.setValueAtTime(freq, t);
      if (freqEnd) f.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), t + dur);
      f.Q.value = 0.8;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0003, gain * gainScale), t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(f); f.connect(g); g.connect(dest || this.sfxGain);
      src.start(t, Math.random() * 0.5, dur + 0.03);
    } catch (e) { /* ignore */ }
  }

  // One-shot sound effects
  sfx(name) {
    if (!this.enabled || !this.ctx || !this.noiseBuf) return;
    if (this.ctx.state === 'suspended') { this.ctx.resume().catch(() => {}); return; }
    const t = this.ctx.currentTime + 0.005;
    try {
      switch (name) {
        case 'menu':
          this._tone(660, t, 0.06, 'square', 0.055, 0.035);
          break;
        case 'confirm':
          this._tone(660, t, 0.07, 'square', 0.07, 0.04);
          this._tone(990, t + 0.075, 0.09, 'square', 0.1, 0.04);
          break;
        case 'talk':
          this._tone(560 + Math.random() * 80, t, 0.035, 'triangle', 0.035, 0.03);
          break;
        case 'sword':
          this._noise(t, 0.13, 0.09, 'bandpass', 2400, 1, null, 900);
          this._tone(520, t, 0.1, 'sawtooth', 0.09, 0.028, null, 170);
          break;
        case 'hit':
          this._tone(190, t, 0.09, 'square', 0.08, 0.055, null, 80);
          this._noise(t, 0.08, 0.09, 'lowpass', 1600);
          break;
        case 'break':
          this._noise(t, 0.14, 0.11, 'lowpass', 2400, 1, null, 500);
          this._tone(140, t, 0.12, 'triangle', 0.1, 0.06, null, 60);
          break;
        case 'kill':
          this._tone(330, t, 0.07, 'square', 0.07, 0.045);
          this._tone(247, t + 0.07, 0.08, 'square', 0.07, 0.045);
          this._tone(165, t + 0.14, 0.15, 'square', 0.08, 0.045);
          this._noise(t, 0.18, 0.07, 'highpass', 2000);
          break;
        case 'hurt':
          this._tone(240, t, 0.2, 'sawtooth', 0.2, 0.07, null, 70);
          this._noise(t, 0.12, 0.07, 'lowpass', 1200);
          break;
        case 'rupee':
          this._tone(1320, t, 0.055, 'square', 0.05, 0.04);
          this._tone(1760, t + 0.06, 0.11, 'square', 0.06, 0.04);
          break;
        case 'heart':
          this._tone(660, t, 0.07, 'triangle', 0.07, 0.06);
          this._tone(880, t + 0.07, 0.07, 'triangle', 0.07, 0.06);
          this._tone(1320, t + 0.14, 0.14, 'triangle', 0.08, 0.06);
          break;
        case 'key':
          this._tone(988, t, 0.08, 'square', 0.05, 0.045);
          this._tone(1319, t + 0.09, 0.16, 'square', 0.06, 0.045);
          break;
        case 'chest':
          [523, 659, 784, 1047].forEach((f, i) => this._tone(f, t + i * 0.075, 0.09, 'square', 0.085, 0.042));
          this._tone(1319, t + 0.3, 0.22, 'triangle', 0.1, 0.05);
          break;
        case 'shard':
          [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => this._tone(f, t + i * 0.085, 0.11, 'square', 0.1, 0.045));
          this._tone(2093, t + 0.52, 0.34, 'triangle', 0.3, 0.055);
          this._noise(t + 0.5, 0.3, 0.03, 'highpass', 5000);
          break;
        case 'secret':
          [392, 523, 659, 784, 1047].forEach((f, i) => this._tone(f, t + i * 0.09, 0.12, 'square', 0.12, 0.045));
          break;
        case 'dash':
          this._noise(t, 0.15, 0.08, 'bandpass', 700, 1, null, 2800);
          break;
        case 'gate':
          this._tone(70, t, 0.7, 'sawtooth', 0.7, 0.07, null, 42);
          this._noise(t, 0.65, 0.07, 'lowpass', 320);
          break;
        case 'door':
          this._tone(140, t, 0.25, 'square', 0.15, 0.05, null, 90);
          this._tone(105, t + 0.18, 0.3, 'square', 0.22, 0.05, null, 60);
          break;
        case 'slam':
          this._sine(95, t, 0.32, 0.32, 1);
          this._noise(t, 0.34, 0.18, 'lowpass', 500);
          this._tone(58, t, 0.3, 'triangle', 0.3, 0.1);
          break;
        case 'shock':
          this._noise(t, 0.2, 0.06, 'bandpass', 1300, 1, null, 500);
          this._tone(160, t, 0.16, 'square', 0.1, 0.03, null, 90);
          break;
        case 'roar':
          this._tone(115, t, 0.75, 'sawtooth', 0.7, 0.09, null, 52);
          this._tone(78, t + 0.08, 0.8, 'square', 0.1, 0.05, null, 40);
          this._noise(t, 0.8, 0.1, 'lowpass', 420, 1, null, 180);
          break;
        case 'bossHit':
          this._tone(150, t, 0.12, 'square', 0.12, 0.06, null, 70);
          this._noise(t, 0.1, 0.1, 'lowpass', 1100);
          break;
        case 'bossDie':
          this._sine(70, t, 1.1, 0.4, 1);
          this._noise(t, 0.9, 0.25, 'lowpass', 800, 1, null, 120);
          [330, 262, 196, 131].forEach((f, i) => this._tone(f, t + i * 0.16, 0.2, 'square', 0.18, 0.055, null, f * 0.5));
          break;
        case 'death':
          [392, 330, 262, 196, 131].forEach((f, i) => this._tone(f, t + i * 0.15, 0.2, 'triangle', 0.22, 0.06));
          break;
        case 'buy':
          this._tone(880, t, 0.06, 'square', 0.05, 0.045);
          this._tone(1175, t + 0.07, 0.06, 'square', 0.05, 0.045);
          this._tone(1568, t + 0.14, 0.16, 'square', 0.07, 0.045);
          break;
        case 'portal':
          this._noise(t, 0.5, 0.08, 'bandpass', 400, 1, null, 2200);
          [262, 392, 523, 659].forEach((f, i) => this._tone(f, t + i * 0.08, 0.22, 'triangle', 0.1, 0.05));
          break;
        case 'deflect':
          this._tone(1400, t, 0.06, 'square', 0.05, 0.04);
          this._tone(930, t + 0.04, 0.08, 'triangle', 0.07, 0.045);
          break;
        case 'bump':
          this._tone(120, t, 0.06, 'square', 0.05, 0.035);
          break;
        default:
          break;
      }
    } catch (e) { /* ignore audio errors */ }
  }
}
