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
    this.voiceCount = 0;
    this.debug = /[?&]debug/.test(location.search) ? debugPanel() : null;
    if (this.hasTTS) {
      this.pickVoice();
      speechSynthesis.addEventListener?.('voiceschanged', () => this.pickVoice());
    }
  }

  // Voices often arrive late (Chrome, iOS), so look again before every line.
  pickVoice() {
    const vs = speechSynthesis.getVoices();
    this.voiceCount = vs.length;
    const sk = vs.filter(v => /^sk([-_]|$)/i.test(v.lang));
    this.voice = sk.find(v => v.localService) || sk[0] || null;
    this.log(`voices: ${vs.length}, slovak: ${sk.map(v => v.name).join(', ') || 'none'}`);
    return this.voice;
  }

  // Speak in Slovak if the device can: with a Slovak voice, or, when the
  // browser has not listed any voices yet (some phones), by language only.
  // A browser that lists voices but no Slovak one would read the text with
  // an English voice, so then only the caption is shown.
  canSpeak() {
    if (!this.hasTTS || this.muted) return false;
    return !!(this.voice || this.pickVoice() || this.voiceCount === 0);
  }

  log(msg) { if (this.debug) this.debug(msg); }

  // Must be called from inside a user gesture (iOS requirement).
  unlock() {
    if (!this.hasTTS) return;
    try {
      speechSynthesis.resume();
      const u = new SpeechSynthesisUtterance('.');
      u.lang = 'sk-SK';
      if (this.voice || this.pickVoice()) u.voice = this.voice; // also warms up an online voice
      u.volume = 0;
      speechSynthesis.speak(u);
      this.log('unlocked');
    } catch (e) { this.log('unlock failed: ' + e.message); }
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
      } else if (text && this.canSpeak()) {
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'sk-SK';
        if (this.voice) u.voice = this.voice;
        u.rate = 0.9;
        u.pitch = 1.1;
        u.onstart = () => {
          this.log(`speaking ${id} (${this.voice ? this.voice.name : 'by language'})`);
          this.warm = true;
          // Safety net from the moment the voice really starts: some browsers never fire onend.
          clearTimeout(this.timer);
          if (this.pending === finish) this.timer = setTimeout(() => finish(true), text.length * 110 + 3000);
        };
        u.onend = () => finish(true);
        u.onerror = e => { this.log(`error ${id}: ${e.error}`); if (e.error !== 'interrupted' && e.error !== 'canceled') finish(true); };
        this.utterance = u; // keep a reference: Chrome drops events of collected utterances
        // Chrome can get stuck paused, and drops a speak() issued right after cancel().
        speechSynthesis.resume();
        setTimeout(() => { if (this.pending === finish) speechSynthesis.speak(u); }, 60);
        // Online voices (Edge, Android, iOS) can take seconds to start. If the
        // voice never starts at all, go on after the caption has been shown.
        this.timer = setTimeout(() => { this.log(`voice did not start for ${id}`); finish(true); }, Math.max(fallbackMs, this.warm ? 6000 : 10000));
      } else {
        if (text) this.log(`no voice for ${id}: caption only`);
        this.timer = setTimeout(() => finish(true), fallbackMs);
      }
    });
  }

  stop() {
    if (this.sound) { this.sound.stop(); this.sound.destroy(); this.sound = null; }
    if (this.hasTTS && (speechSynthesis.speaking || speechSynthesis.pending)) speechSynthesis.cancel();
    if (this.pending) { const p = this.pending; this.pending = null; clearTimeout(this.timer); p(false); }
  }

  setMuted(m) { this.muted = m; if (m) this.stop(); }
}

// ?debug in the address shows what the speech engine is doing, for phones
// where the voice stays silent.
function debugPanel() {
  const el = document.createElement('pre');
  el.style.cssText = 'position:fixed;left:0;bottom:0;z-index:99;margin:0;padding:6px 8px;max-height:40vh;overflow:auto;'
    + 'font:12px monospace;color:#fff;background:rgba(0,0,0,.7);pointer-events:none;white-space:pre-wrap;';
  document.body.appendChild(el);
  const lines = [navigator.userAgent];
  return msg => { lines.push(new Date().toLocaleTimeString() + ' ' + msg); el.textContent = lines.slice(-14).join('\n'); };
}
