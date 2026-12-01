// Background music "Tichá noc" (Franz X. Gruber, 1818 – public domain).
// Plays the recording in assets/audio/music/ on a loop; if it cannot be
// loaded, falls back to a music box synthesised with WebAudio.
// Also a few small sound effects.

export const MUSIC_FILE = 'assets/audio/music/silent-night.mp3';
// Volume knobs (0–1). The music loops in every scene: a bit louder when nobody
// is speaking, turned down while a narration line plays.
const FILE_GAIN = 0.7;   // the recording vs. the music-box fallback (the mp3 is mastered loud)
const DUCK = 0.2;        // share of the music volume left while narration plays

const N = n => 440 * Math.pow(2, (n - 69) / 12);
const M = { C3: 48, G2: 43, F2: 41, D3: 50, C4: 60, D4: 62, E4: 64, F4: 65, G4: 67, A4: 69, B4: 71, C5: 72, D5: 74, E5: 76, F5: 77 };

// [note, length in eighths] — 6/8 time
const MELODY = [
  ['G4', 3], ['A4', 1], ['G4', 2], ['E4', 6],
  ['G4', 3], ['A4', 1], ['G4', 2], ['E4', 6],
  ['D5', 4], ['D5', 2], ['B4', 6],
  ['C5', 4], ['C5', 2], ['G4', 6],
  ['A4', 4], ['A4', 2], ['C5', 3], ['B4', 1], ['A4', 2],
  ['G4', 3], ['A4', 1], ['G4', 2], ['E4', 6],
  ['A4', 4], ['A4', 2], ['C5', 3], ['B4', 1], ['A4', 2],
  ['G4', 3], ['A4', 1], ['G4', 2], ['E4', 6],
  ['D5', 4], ['D5', 2], ['F5', 3], ['D5', 1], ['B4', 2],
  ['C5', 6], ['E5', 6],
  ['C5', 3], ['G4', 1], ['E4', 2], ['G4', 3], ['F4', 1], ['D4', 2],
  ['C4', 12], [null, 6],
];
// one bass note per bar (bars of 6 eighths)
const BASS = ['C3', 'C3', 'C3', 'C3', 'G2', 'G2', 'C3', 'C3', 'F2', 'F2', 'C3', 'C3', 'F2', 'F2', 'C3', 'C3', 'G2', 'G2', 'C3', 'C3', 'C3', 'G2', 'C3', 'C3', null];

const EIGHTH = 0.3;

export class Music {
  constructor(game) {
    this.ctx = game.sound.context || new (window.AudioContext || window.webkitAudioContext)();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(this.ctx.destination);
    this.sfx = this.ctx.createGain();
    this.sfx.gain.value = 0.35;
    this.sfx.connect(this.ctx.destination);
    this.level = 0.16;
    this.muted = false;
    this.playing = false;
    this.game = game;
    this.buffer = null;     // decoded recording (loaded by BootScene)
    this.source = null;
    // Pause all sound while the app is in the background (phone locked, tab switched).
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.ctx.suspend?.();
      else if (this.playing) this.resume();
    });
  }

  playBackground() {
    if (this.source || this.timer) return;
    const buf = this.game.cache.audio.get('music');
    if (typeof AudioBuffer !== 'undefined' && buf instanceof AudioBuffer) {
      this.buffer = buf;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      // The recording swells in from silence for ~5 s: start (and loop back)
      // where it is properly audible, and end the loop after its fade-out.
      const [a, b] = this.soundBounds(buf);
      src.loopStart = a;
      src.loopEnd = b;
      const g = this.ctx.createGain();
      g.gain.value = FILE_GAIN;
      src.connect(g).connect(this.master);
      src.start(this.ctx.currentTime + 0.05, a);
      this.source = src;
    } else {
      // recording missing or not decodable: music box
      this.nextTime = this.ctx.currentTime + 0.2;
      this.loop();
    }
  }

  // [start, end] in seconds: start where the loudness first comes within
  // 12 dB of the average, end after the last bit that is not near-silent.
  soundBounds(buf) {
    const d = buf.getChannelData(0), sr = buf.sampleRate, win = Math.round(sr * 0.05);
    const rms = (i) => { let q = 0; for (let k = i; k < i + win; k++) q += d[k] * d[k]; return Math.sqrt(q / win); };
    let total = 0;
    for (let i = 0; i < d.length; i += 64) total += d[i] * d[i];
    const avg = Math.sqrt(total / Math.ceil(d.length / 64));
    let a = 0, b = d.length - win;
    while (a < b && rms(a) < avg / 4) a += win;
    while (b > a && rms(b) < avg / 30) b -= win;
    return [Math.max(0, a - win * 2) / sr, Math.min(d.length, b + win * 4) / sr];
  }

  resume() { if (this.ctx.state !== 'running') this.ctx.resume(); }

  tone(freq, t, dur, vel, out = this.master) {
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vel, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g.connect(out);
    [[1, 1], [2, 0.25], [3, 0.08]].forEach(([mul, amp]) => {
      const o = this.ctx.createOscillator();
      const og = this.ctx.createGain();
      o.type = 'sine';
      o.frequency.value = freq * mul;
      og.gain.value = amp;
      o.connect(og).connect(g);
      o.start(t);
      o.stop(t + dur + 0.05);
    });
  }

  start() {
    this.resume();
    if (this.playing) return;
    this.playing = true;
    this.fade(this.muted ? 0 : this.level, 0.3);
    this.playBackground();
  }

  loop() {
    if (!this.playing) return;
    let t = this.nextTime, pos = 0;
    for (const [n, len] of MELODY) {
      if (n) this.tone(N(M[n]), t + pos * EIGHTH, Math.max(1.2, len * EIGHTH * 1.4), 0.5);
      pos += len;
    }
    BASS.forEach((b, i) => {
      if (!b) return;
      this.tone(N(M[b]), t + i * 6 * EIGHTH, 2.2, 0.22);
      this.tone(N(M[b] + 12), t + (i * 6 + 3) * EIGHTH, 1.4, 0.12);
    });
    const total = pos * EIGHTH;
    this.nextTime = t + total;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.loop(), (this.nextTime - this.ctx.currentTime - 1) * 1000);
  }

  fade(to, sec = 0.6) {
    const g = this.master.gain, now = this.ctx.currentTime;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(to, now + sec);
  }

  duck(on) { if (!this.muted) this.fade(on ? this.level * DUCK : this.level, 0.4); }

  setMuted(m) {
    this.muted = m;
    this.fade(m ? 0 : this.level, 0.3);
    this.sfx.gain.value = m ? 0 : 0.35;
  }

  // ---- effects ----
  chime() {
    this.resume();
    const t = this.ctx.currentTime;
    [1568, 2093, 2637].forEach((f, i) => this.tone(f, t + i * 0.07, 0.9, 0.25, this.sfx));
  }
  pop() {
    this.resume();
    const t = this.ctx.currentTime;
    this.tone(880, t, 0.25, 0.3, this.sfx);
    this.tone(1320, t + 0.05, 0.3, 0.2, this.sfx);
  }
  sparkle() {
    this.resume();
    const t = this.ctx.currentTime;
    [2093, 2349, 2637, 3136, 3520].forEach((f, i) => this.tone(f, t + i * 0.05, 0.6, 0.12, this.sfx));
  }
  choir() {
    this.resume();
    const t = this.ctx.currentTime;
    [523, 659, 784, 1047].forEach((f, i) => this.tone(f, t + i * 0.02, 2.2, 0.12, this.sfx));
  }
}
