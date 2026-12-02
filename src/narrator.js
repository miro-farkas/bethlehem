import { LINES } from './texts.js';

// Plays a narration line: recorded file if available, otherwise Slovak TTS,
// otherwise just shows the subtitle for a reasonable time.
export class Narrator {
  constructor(game) {
    this.game = game;
    this.seq = 0;
    this.pending = null;   // resolve fn of the line in progress
    this.sound = null;
    this.timer = null;
    this.voice = null;
    this.muted = false;
    this.listeners = new Set(); // (text|null) => void  — subtitle + music ducking
    this.hasTTS = 'speechSynthesis' in window;
    if (this.hasTTS) {
      const pick = () => {
        const vs = speechSynthesis.getVoices();
        this.voice = vs.find(v => /^sk([-_]|$)/i.test(v.lang)) || null;
      };
      pick();
      speechSynthesis.addEventListener?.('voiceschanged', pick);
    }
  }

  // Must be called from inside a user gesture (iOS requirement).
  unlock() {
    if (this.hasTTS) {
      try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch (e) { /* ignore */ }
    }
  }

  on(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  emit(text) { this.listeners.forEach(fn => fn(text)); }

  hasRecording(id) { return this.game.cache.audio.exists(id); }

  // Play a short clip (e.g. animal sound) if it was recorded. Resolves when done.
  clip(id) {
    if (!this.hasRecording(id) || this.muted) return Promise.resolve(true);
    return this.say(id, { silentText: true });
  }

  // Resolves true when the line finished, false if it was interrupted.
  say(id, { silentText = false } = {}) {
    this.stop();
    const my = ++this.seq;
    const text = LINES[id] || '';
    if (!silentText) this.emit(text);

    return new Promise(resolve => {
      let settled = false;
      const finish = ok => {
        if (settled) return;
        settled = true;
        if (this.pending === finish) { this.pending = null; clearTimeout(this.timer); }
        if (my === this.seq) this.emit(null);
        resolve(ok);
      };
      this.pending = finish;
      // no voice: keep the caption up about as long as a quick reader needs
      const fallbackMs = Math.max(1800, text.length * 55);

      if (this.hasRecording(id) && !this.muted) {
        this.sound = this.game.sound.add(id);
        this.sound.once('complete', () => finish(true));
        this.sound.play();
        this.timer = setTimeout(() => finish(true), (this.sound.duration || 30) * 1000 + 1500);
      } else if (this.hasTTS && this.voice && !this.muted && text) {
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'sk-SK';
        u.voice = this.voice;
        u.rate = 0.9;
        u.pitch = 1.1;
        u.onend = () => finish(true);
        u.onerror = () => finish(true);
        speechSynthesis.cancel();
        speechSynthesis.speak(u);
        // Safety net: some browsers never fire onend.
        this.timer = setTimeout(() => finish(true), text.length * 110 + 1500);
      } else {
        this.timer = setTimeout(() => finish(true), fallbackMs);
      }
    });
  }

  stop() {
    if (this.sound) { this.sound.stop(); this.sound.destroy(); this.sound = null; }
    if (this.hasTTS) speechSynthesis.cancel();
    if (this.pending) { const p = this.pending; this.pending = null; clearTimeout(this.timer); p(false); }
  }

  setMuted(m) { this.muted = m; if (m) this.stop(); }
}
