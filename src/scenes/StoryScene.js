import { W, H, FONT, app, addSky, addStar, img, button, sparkles, bob, hop, subtitles, soundButton, fadeTo, callToAction, doubleTapFullscreen, watermark } from '../ui.js';
import { buildNativity, makeTappable } from '../nativity.js';

// Each chapter: lines to narrate + build(scene) returning hooks per line id.
const CHAPTERS = [
  { // 1 – journey to Bethlehem
    lines: ['story_01_a', 'story_01_b'],
    build(sc) {
      addSky(sc);
      sc.add.image(W / 2, H / 2, 'bg_road');
      const om = img(sc, -260, 850, 'oslik_maria', 0.95);
      const jz = img(sc, -60, 852, 'jozef', 0.85);
      const walkers = [om, jz];
      walkers.forEach((w, i) => sc.tweens.add({ targets: w, y: w.y - 8, duration: 260, yoyo: true, repeat: -1, delay: i * 130 }));
      return {
        story_01_a: () => sc.tweens.add({ targets: walkers, x: '+=900', duration: 6000, ease: 'Sine.out' }),
        story_01_b: () => sparkles(sc, om.x + 30, om.y - 230, 12),
      };
    },
  },
  { // 2 – no room at the inn
    lines: ['story_02_a', 'story_02_b'],
    build(sc) {
      addSky(sc, 'bg_sky', { maxY: 450 });
      sc.add.image(W / 2, H / 2, 'bg_town');
      sc.add.image(1060, 800, 'hostinec').setOrigin(0.5, 1);
      const host = img(sc, 1060, 806, 'hostinsky', 0.8).setAlpha(0);
      const door = sc.add.image(1060 - 55, 800, 'dvere').setOrigin(0, 1).setScale(1, 1.3);
      const om = img(sc, 560, 850, 'oslik_maria', 0.9);
      const jz = img(sc, 820, 852, 'jozef', 0.85);
      return {
        story_02_a: () => { hop(sc, jz, 20); sc.time.delayedCall(500, () => hop(sc, jz, 20)); },
        story_02_b: () => {
          sc.tweens.add({ targets: door, scaleX: 0.15, duration: 500 });
          sc.tweens.add({ targets: host, alpha: 1, duration: 500, delay: 200 });
          sc.tweens.add({ targets: host, angle: -6, duration: 400, yoyo: true, repeat: 2, delay: 900 });
          void om;
        },
      };
    },
  },
  { // 3 – birth in the stable
    lines: ['story_03_a', 'story_03_b', 'story_03_c'],
    build(sc) {
      addSky(sc);
      sc.add.image(W / 2, H / 2, 'bg_far');
      sc.add.image(W / 2, H / 2, 'bg_hill');
      const luc = sc.add.image(800, 180, 'luc').setOrigin(0.5, 0).setScale(1.5, 0.95).setAlpha(0);
      const star = sc.add.container(0, 0).setAlpha(0);
      const st = addStar(sc, 800, 110, 0.8); star.add([st.glow, st.star]);
      const light = sc.add.image(800, 640, 'svetlo').setScale(2.2).setAlpha(0.3);
      sc.add.image(800, 800, 'mastal').setOrigin(0.5, 1).setScale(1.2, 1); // wide enough for the ox and donkey
      img(sc, 595, 760, 'volcek', 0.55, true);
      img(sc, 1005, 760, 'oslik', 0.55, true);
      const maria = img(sc, 708, 800, 'maria', 0.9);
      const jasle = img(sc, 800, 803, 'jasle', 0.82);
      const jezisko = img(sc, 800, 803, 'jezisko', 0.82).setAlpha(0);
      img(sc, 893, 800, 'jozef', 0.9);
      sc.add.image(W / 2, H / 2 + 40, 'bg_front');
      return {
        story_03_b: () => {
          sc.tweens.add({ targets: jezisko, alpha: 1, duration: 1200 });
          sc.tweens.add({ targets: jasle, alpha: 0, duration: 1200 });
          sc.tweens.add({ targets: light, alpha: 1, duration: 1500 });
          sc.tweens.add({ targets: [star, luc], alpha: 1, duration: 2000, delay: 600 });
          app().music.chime();
          sparkles(sc, 800, 720, 16, 160);
        },
        story_03_c: () => sc.tweens.add({ targets: maria, angle: 5, duration: 900, yoyo: true, repeat: 1, ease: 'Sine.inOut' }),
      };
    },
  },
  { // 4 – angel and shepherds
    lines: ['story_04_a', 'story_04_b', 'story_04_c', 'story_04_d'],
    build(sc) {
      addSky(sc);
      sc.add.image(W / 2, H / 2, 'bg_field');
      const fire = img(sc, 700, 845, 'ohen', 0.8);
      sc.tweens.add({ targets: fire, scaleY: 0.86, scaleX: 0.76, duration: 180, yoyo: true, repeat: -1 });
      const glow = sc.add.image(700, 790, 'svetlo').setScale(1.2);
      sc.tweens.add({ targets: glow, alpha: 0.6, duration: 300, yoyo: true, repeat: -1 });
      const p1 = img(sc, 520, 850, 'pastier1', 0.9);
      const p2 = img(sc, 880, 855, 'pastier2', 0.9);
      const sheep = [img(sc, 260, 870, 'ovecka', 0.8), img(sc, 1100, 878, 'ovecka', 0.75, true), img(sc, 1290, 860, 'ovecka', 0.7)];
      const flash = sc.add.rectangle(W / 2, H / 2, W, H, 0xfff6d0).setAlpha(0).setDepth(50);
      const aglow = sc.add.image(1200, -300, 'ziara').setScale(1.2);
      const angel = img(sc, 1200, -100, 'anjel', 1);
      return {
        story_04_a: () => sheep.forEach((s, i) => sc.time.delayedCall(600 + i * 500, () => hop(sc, s, 25))),
        story_04_b: () => {
          sc.tweens.add({ targets: flash, alpha: 0.7, duration: 400, yoyo: true, hold: 200 });
          sc.tweens.add({ targets: angel, y: 560, duration: 2200, ease: 'Cubic.out', onComplete: () => bob(sc, angel, 14, 1600) });
          sc.tweens.add({ targets: aglow, y: 410, duration: 2200, ease: 'Cubic.out' });
          app().music.choir();
          sc.time.delayedCall(1200, () => sparkles(sc, 1200, 420, 20, 220));
        },
        story_04_c: () => [p1, p2, ...sheep].forEach(t => hop(sc, t, 20)),
        story_04_d: () => {
          [p1, p2, ...sheep].forEach((t, i) => {
            sc.tweens.add({ targets: t, x: t.x + 1400, duration: 4500, delay: i * 150, ease: 'Sine.in' });
            sc.tweens.add({ targets: t, y: t.y - 10, duration: 220, yoyo: true, repeat: -1 });
          });
        },
      };
    },
  },
  { // 5 – three kings
    lines: ['story_05_a', 'story_05_b'],
    build(sc) {
      addSky(sc, 'bg_desert_sky', { stars: 70, maxY: 520, seed: 3 });
      const st = addStar(sc, 1350, 140, 0.75);
      sc.add.image(W / 2, H / 2, 'bg_desert');
      const kings = ['tava_melichar', 'tava_gaspar', 'tava_baltazar'].map((k, i) => img(sc, -180 - i * 290, 860, k, 0.8));
      kings.forEach((k, i) => sc.tweens.add({ targets: k, y: k.y - 6, duration: 340, yoyo: true, repeat: -1, delay: i * 120 }));
      return {
        story_05_a: () => { sparkles(sc, 1350, 140, 18, 200); app().music.chime(); sc.tweens.add({ targets: st.star, angle: 360, duration: 2000 }); },
        story_05_b: () => sc.tweens.add({ targets: kings, x: '+=1150', duration: 7000, ease: 'Sine.out' }),
      };
    },
  },
  { // 6 – everyone at the manger
    lines: ['story_06_a', 'story_06_b', 'story_06_c', 'story_06_d'],
    build(sc) {
      const s = buildNativity(sc);
      sc.nativity = s; // figures become tappable when the chapter ends
      const left = [s.pastier1, s.pastier2, s.ovecka1, s.ovecka2];
      const right = [s.melichar, s.gaspar, s.baltazar, s.tava];
      left.forEach(t => { t._x = t.x; t.x -= 700; });
      right.forEach(t => { t._x = t.x; t.x += 700; });
      return {
        story_06_a: () => {
          [...left, ...right].forEach((t, i) => sc.tweens.add({ targets: t, x: t._x, duration: 2500, delay: (i % 4) * 200, ease: 'Sine.out' }));
          sparkles(sc, 800, 120, 14, 180);
        },
        story_06_b: () => [s.melichar, s.gaspar, s.baltazar].forEach((k, i) =>
          sc.tweens.add({ targets: k, angle: -10, duration: 500, yoyo: true, hold: 600, delay: i * 400, onStart: () => sparkles(sc, k.x, k.y - 120, 8, 80) })),
        story_06_c: () => { hop(sc, s.ovecka1, 30); hop(sc, s.ovecka2, 30); hop(sc, s.pastier1, 20); },
        story_06_d: () => {
          app().music.sparkle();
          for (let i = 0; i < 6; i++) sc.time.delayedCall(i * 250, () => sparkles(sc, 200 + Math.random() * 1200, 100 + Math.random() * 300, 12, 160));
          const t = sc.add.text(W / 2, 330, 'Veselé Vianoce!', {
            fontFamily: FONT, fontSize: '100px', fontStyle: 'bold', color: '#ffe08a', stroke: '#3a2a6e', strokeThickness: 10,
            shadow: { offsetX: 0, offsetY: 6, color: '#000', blur: 12, fill: true },
          }).setOrigin(0.5).setScale(0).setDepth(80);
          sc.tweens.add({ targets: t, scale: 1, duration: 700, ease: 'Back.out' });
          sc.greeting = t;
        },
      };
    },
  },
];

export class StoryScene extends Phaser.Scene {
  constructor() { super('Story'); }

  init(data) { this.ch = data.ch || 0; this.intro = !!data.intro; this._leaving = false; }

  create() {
    this.cameras.main.fadeIn(400, 7, 13, 46);
    const chapter = CHAPTERS[this.ch];
    const hooks = chapter.build(this) || {};
    const last = this.ch === CHAPTERS.length - 1;
    app().track(`chapter-${this.ch + 1}`);

    subtitles(this, 160);
    button(this, 'btn_home', 80, 80, () => fadeTo(this, 'Title'), 0.7);
    soundButton(this);
    doubleTapFullscreen(this);
    watermark(this);
    // chapter dots
    CHAPTERS.forEach((_, i) => this.add.circle(W / 2 - (CHAPTERS.length - 1) * 22 + i * 44, 50, i === this.ch ? 12 : 8,
      i === this.ch ? 0xffe08a : 0xffffff, i === this.ch ? 1 : 0.4).setDepth(100));

    if (this.ch > 0) button(this, 'btn_prev', 90, H - 90, () => fadeTo(this, 'Story', { ch: this.ch - 1 }), 0.8);
    const next = button(this, last ? 'btn_scene' : 'btn_next', W - 90, H - 90,
      () => (last ? fadeTo(this, 'Explore', { intro: false }) : fadeTo(this, 'Story', { ch: this.ch + 1 })), 0.8);

    this.run(chapter, hooks, next, last);
  }

  async run(chapter, hooks, next, last) {
    const n = app().narrator;
    await new Promise(r => this.time.delayedCall(300, r));
    if (this.intro && !(await n.say('ui_vitaj'))) return;
    for (const id of chapter.lines) {
      if (!this.sys.isActive()) return;
      hooks[id]?.();
      if (!(await n.say(id, { silentText: id === 'story_06_d' }))) return;
      await new Promise(r => this.time.delayedCall(150, r));
    }
    if (!this.sys.isActive()) return;
    if (last) {
      // "Now you can touch every figure": make that true right here.
      makeTappable(this, this.nativity, () => {
        if (this.greeting) { this.tweens.add({ targets: this.greeting, alpha: 0, duration: 400 }); this.greeting = null; }
      });
      callToAction(this, next);
      await n.say('ui_preskumaj');
    } else {
      callToAction(this, next);
    }
  }
}
