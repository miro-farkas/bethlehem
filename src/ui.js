// Shared helpers for all scenes.
export const W = 1600, H = 900;
export const FONT = '"Trebuchet MS", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

export const app = () => window.APP;

// Deterministic pseudo-random so the sky looks the same every time.
function rng(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }

export function addSky(scene, key = 'bg_sky', { stars = 90, maxY = 560, seed = 7 } = {}) {
  scene.add.image(W / 2, H / 2, key);
  const r = rng(seed);
  for (let i = 0; i < stars; i++) {
    const s = scene.add.circle(r() * W, r() * maxY, [1.2, 1.6, 2, 2.6][Math.floor(r() * 4)], 0xfff8dc, 0.5 + r() * 0.5);
    scene.tweens.add({ targets: s, alpha: 0.15, duration: 1500 + r() * 2500, yoyo: true, repeat: -1, delay: r() * 2000, ease: 'Sine.inOut' });
  }
}

export function addStar(scene, x, y, scale = 1) {
  const glow = scene.add.image(x, y, 'ziara').setScale(scale * 0.8);
  const star = scene.add.image(x, y, 'hviezda').setScale(scale).setOrigin(0.5, 0.4);
  scene.tweens.add({ targets: glow, scale: scale * 0.95, duration: 2000, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  scene.tweens.add({ targets: star, scale: scale * 1.06, duration: 2000, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  return { glow, star };
}

export function img(scene, x, y, key, scale = 1, flip = false) {
  return scene.add.image(x, y, key).setOrigin(0.5, 1).setScale(scale).setFlipX(flip);
}

export function button(scene, key, x, y, onTap, scale = 0.8) {
  const b = scene.add.image(x, y, key).setScale(scale).setInteractive({ useHandCursor: true }).setDepth(100);
  b.on('pointerdown', () => {
    app().music.pop();
    scene.tweens.add({ targets: b, scale: scale * 0.85, duration: 80, yoyo: true });
    onTap();
  });
  return b;
}

export function pulse(scene, target, amount = 1.12) {
  const s = target.scale;
  return scene.tweens.add({ targets: target, scale: s * amount, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
}

// The chapter is over: make the button impossible to miss. It pulses, glows
// and throws a few sparkles every couple of seconds until it is tapped.
export function callToAction(scene, b, amount = 1.2) {
  app().music.chime();
  const ring = scene.add.image(b.x, b.y, 'ziara').setScale(b.scale * 0.6).setDepth(b.depth - 1).setAlpha(0);
  scene.tweens.add({ targets: ring, alpha: 1, scale: b.scale * 1.1, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  pulse(scene, b, amount);
  const burst = () => sparkles(scene, b.x, b.y, 8, 90);
  burst();
  scene.time.addEvent({ delay: 2000, loop: true, callback: burst });
}

export function sparkles(scene, x, y, n = 10, spread = 120) {
  for (let i = 0; i < n; i++) {
    const s = scene.add.image(x, y, 'iskra').setScale(0.3 + Math.random() * 0.5).setDepth(90).setAlpha(1);
    const a = Math.random() * Math.PI * 2, d = spread * (0.4 + Math.random() * 0.6);
    scene.tweens.add({
      targets: s, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d - 30, angle: 180, alpha: 0, scale: 0.1,
      duration: 900 + Math.random() * 600, ease: 'Cubic.out', onComplete: () => s.destroy(),
    });
  }
}

// Gentle up/down floating.
export function bob(scene, t, dy = 10, dur = 1600) {
  return scene.tweens.add({ targets: t, y: t.y - dy, duration: dur, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
}

export function wiggle(scene, t, deg = 6) {
  scene.tweens.add({ targets: t, angle: { from: -deg, to: deg }, duration: 120, yoyo: true, repeat: 3, onComplete: () => (t.angle = 0) });
}

export function hop(scene, t, h = 40) {
  if (t._hopping) return;
  t._hopping = true;
  const y = t.y;
  scene.tweens.add({ targets: t, y: y - h, duration: 220, yoyo: true, ease: 'Quad.out', onComplete: () => { t.y = y; t._hopping = false; } });
}

// Subtitle box at the bottom; follows the narrator.
export function subtitles(scene, y = 830, size = 38) {
  const c = scene.add.container(W / 2, y).setDepth(200).setAlpha(0);
  const bg = scene.add.graphics();
  const t = scene.add.text(0, 0, '', {
    fontFamily: FONT, fontSize: size + 'px', color: '#fff8e6', align: 'center', wordWrap: { width: 1040 },
    stroke: '#0b1030', strokeThickness: 4,
  }).setOrigin(0.5);
  c.add([bg, t]);
  const off = app().narrator.on(text => {
    if (!scene.sys.isActive()) return;
    app().music.duck(!!text);
    // A new line can start while the previous one is still fading out:
    // drop the running fade, or it would hide the new subtitle.
    scene.tweens.killTweensOf(c);
    if (!text) { scene.tweens.add({ targets: c, alpha: 0, duration: 250 }); return; }
    t.setText(text);
    const w = t.width + 60, h = t.height + 30;
    bg.clear().fillStyle(0x0b1030, 0.6).fillRoundedRect(-w / 2, -h / 2, w, h, 24);
    scene.tweens.add({ targets: c, alpha: 1, duration: 200 });
  });
  scene.events.once('shutdown', () => { off(); app().narrator.stop(); });
  return c;
}

export function soundButton(scene, x = W - 80, y = 80) {
  const key = () => (app().muted ? 'btn_mute' : 'btn_sound');
  const b = button(scene, key(), x, y, () => {
    app().setMuted(!app().muted);
    b.setTexture(key());
  }, 0.7);
  return b;
}

export function fadeTo(scene, key, data) {
  if (scene._leaving) return;
  scene._leaving = true;
  // Scene objects are reused: clear the flag once this scene has stopped,
  // or its buttons would stay dead the next time it is shown.
  scene.events.once('shutdown', () => { scene._leaving = false; });
  app().narrator.stop();
  scene.cameras.main.fadeOut(350, 7, 13, 46);
  scene.cameras.main.once('camerafadeoutcomplete', () => scene.scene.start(key, data));
}

// Fullscreen of the whole page. Phaser's own fullscreen moves the canvas into
// a new element, which on Android left the game too small after leaving it.
export const fullscreen = {
  // iPhone Safari has no fullscreen for web pages.
  supported: () => !!(document.fullscreenEnabled || document.webkitFullscreenEnabled),
  active: () => !!(document.fullscreenElement || document.webkitFullscreenElement),
  // An installed app already runs fullscreen. (While the page itself is
  // fullscreen this media query matches too, so only ask when not active.)
  installed: () => matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches,
  enter() {
    if (this.installed()) return;
    const el = document.documentElement;
    const req = el.requestFullscreen || el.webkitRequestFullscreen;
    try {
      Promise.resolve(req?.call(el, { navigationUI: 'hide' }))
        .then(() => screen.orientation?.lock?.('landscape'))
        .catch(() => { /* not allowed: stay as we are */ });
    } catch (e) { /* ignore */ }
  },
  exit() {
    const ex = document.exitFullscreen || document.webkitExitFullscreen;
    try { Promise.resolve(ex?.call(document)).catch(() => {}); } catch (e) { /* ignore */ }
  },
  toggle() { this.active() ? this.exit() : this.enter(); },
};

// Double tap (or double click) on an empty spot toggles fullscreen. Taps on
// figures and buttons never count, so playing doesn't switch it by accident.
// The second tap is acted on when the finger lifts: Safari (iPad) and Chrome
// only allow fullscreen from a finished tap, not from a finger going down.
// iPhone Safari has no fullscreen for web pages at all, so there the double
// tap shows how to add the app to the home screen, which opens it fullscreen.
export function doubleTapFullscreen(scene) {
  if (!fullscreen.supported() && fullscreen.installed()) return;
  let last = null, downOver = false;
  scene.input.on('pointerdown', (p, over) => { downOver = over.length > 0; });
  scene.input.on('pointerup', (p, over) => {
    if (downOver || over.length) { last = null; return; }
    const now = performance.now();
    if (last && now - last.t < 400 && Math.hypot(p.x - last.x, p.y - last.y) < 60) {
      last = null;
      if (fullscreen.supported()) fullscreen.toggle();
      else homeScreenHint();
    } else last = { t: now, x: p.x, y: p.y };
  });
}

// A short note for iPhone: Share, then Add to Home Screen. Tap closes it.
function homeScreenHint() {
  if (document.getElementById('hint')) return;
  const el = document.createElement('div');
  el.id = 'hint';
  el.innerHTML = '<style>#hint b{color:#fff}</style><div>Celá obrazovka na iPhone:<br>ťukni na <b>⋯</b> alebo <b>Zdieľať</b> '
    + '<svg viewBox="0 0 24 24" width="30" height="30" style="vertical-align:-6px" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'
    + '<path d="M12 3v12M7 8l5-5 5 5M5 12v8h14v-8"/></svg><br>'
    + 'a vyber <b>Pridať na plochu</b>.<br><small>Betlehem sa potom otvorí z plochy na celú obrazovku.</small></div>';
  el.style.cssText = 'position:fixed;inset:0;z-index:20;display:flex;align-items:center;justify-content:center;'
    + 'background:rgba(7,13,46,.82);color:#ffe08a;font:bold 24px "Trebuchet MS",sans-serif;text-align:center;line-height:1.5;padding:20px';
  const close = () => el.remove();
  el.addEventListener('pointerup', close);
  setTimeout(close, 9000);
  document.body.appendChild(el);
}

// Small copyright line in the bottom-right corner of every screen.
export function watermark(scene) {
  return scene.add.text(W - 14, H - 8, '© 2026 Farkas family', {
    // handwriting fonts the phones already have: Windows, iPhone/Mac, Android
    fontFamily: '"Segoe Script", "Snell Roundhand", "Dancing Script", "Brush Script MT", cursive',
    fontSize: '20px', color: '#ffffff',
  }).setOrigin(1, 1).setAlpha(0.5).setDepth(300);
}
