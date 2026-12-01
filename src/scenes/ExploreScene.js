import { W, H, app, button, sparkles, hop, wiggle, subtitles, soundButton, fadeTo } from '../ui.js';
import { buildNativity } from '../nativity.js';

export class ExploreScene extends Phaser.Scene {
  constructor() { super('Explore'); }

  init(data) { this.intro = data.intro !== false; this._leaving = false; }

  create() {
    this.cameras.main.fadeIn(400, 7, 13, 46);
    const s = buildNativity(this);
    const m = app().music, n = app().narrator;

    const glow = (t, scale = 1.06) => this.tweens.add({ targets: t, scale: t.scale * scale, duration: 180, yoyo: true });
    const bow = t => this.tweens.add({ targets: t, angle: -10, duration: 350, yoyo: true, hold: 400 });

    // what happens when a figure is tapped
    const actions = {
      jezisko: [s.jezisko, t => { glow(t); sparkles(this, t.x, t.y - 80, 16, 140); m.chime(); }],
      maria: [s.maria, t => this.tweens.add({ targets: t, angle: 5, duration: 500, yoyo: true, repeat: 1, ease: 'Sine.inOut' })],
      jozef: [s.jozef, t => hop(this, t, 25)],
      anjel: [s.anjel, t => { sparkles(this, t.x, t.y - 120, 20, 180); m.choir(); this.tweens.add({ targets: t, scale: t.scale * 1.1, duration: 300, yoyo: true }); }],
      hviezda: [s.hviezda, t => {
        m.sparkle();
        this.tweens.add({ targets: t, angle: t.angle + 360, duration: 1200, ease: 'Cubic.inOut' });
        for (let i = 0; i < 8; i++) this.time.delayedCall(i * 120, () => sparkles(this, 800, 140 + i * 75, 5, 60));
      }],
      pastieri: [[s.pastier1, s.pastier2], ts => ts.forEach((t, i) => this.time.delayedCall(i * 150, () => hop(this, t, 30)))],
      melichar: [s.melichar, t => { bow(t); sparkles(this, t.x, t.y - 110, 10, 90); }],
      gaspar: [s.gaspar, t => { bow(t); sparkles(this, t.x, t.y - 110, 10, 90); }],
      baltazar: [s.baltazar, t => { bow(t); sparkles(this, t.x, t.y - 110, 10, 90); }],
      tava: [s.tava, t => wiggle(this, t, 3)],
      oslik: [s.oslik, t => wiggle(this, t, 5), 'zvuk_oslik'],
      volcek: [s.volcek, t => wiggle(this, t, 5), 'zvuk_volcek'],
      ovecka: [[s.ovecka1, s.ovecka2], ts => ts.forEach(t => hop(this, t, 35)), 'zvuk_ovecka'],
      betlehem: [s.betlehem, t => sparkles(this, t.x, t.y, 14, 160)],
    };

    let busy = 0;
    for (const [id, [target, anim, sound]] of Object.entries(actions)) {
      const targets = Array.isArray(target) ? target : [target];
      targets.forEach(t => {
        t.setInteractive({ useHandCursor: true });
        t.on('pointerdown', async (p, lx, ly, ev) => {
          ev?.stopPropagation();
          this.lastTap = this.time.now;
          m.pop();
          anim(Array.isArray(target) ? target : t);
          const my = ++busy;
          if (sound && !(await n.clip(sound))) return;
          if (my !== busy) return;
          n.say('explore_' + id);
        });
      });
    }

    // taps on empty sky leave a little sparkle
    this.input.on('pointerdown', (p, over) => {
      if (over.length) return;
      sparkles(this, p.worldX, p.worldY, 6, 60);
      m.sparkle();
    });

    // idle hint: sparkle a random figure every few seconds
    this.lastTap = this.time.now;
    const hintables = [s.jezisko, s.anjel, s.hviezda, s.maria, s.jozef, s.melichar, s.pastier1, s.oslik, s.ovecka1];
    this.time.addEvent({
      delay: 5000, loop: true, callback: () => {
        if (this.time.now - this.lastTap < 7000) return;
        const t = Phaser.Utils.Array.GetRandom(hintables);
        sparkles(this, t.x, t.y - t.displayHeight * 0.6, 8, 70);
      },
    });

    subtitles(this, 850, 32);
    button(this, 'btn_home', 80, 80, () => fadeTo(this, 'Title'), 0.7);
    button(this, 'btn_story', W - 190, 80, () => fadeTo(this, 'Story', { ch: 0 }), 0.7);
    soundButton(this);

    if (this.intro) this.time.delayedCall(700, () => n.say('ui_preskumaj'));
    void H;
  }
}
