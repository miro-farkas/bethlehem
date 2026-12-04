import { W, H, app, button, sparkles, subtitles, soundButton, fadeTo, doubleTapFullscreen, watermark } from '../ui.js';
import { buildNativity, makeTappable } from '../nativity.js';

export class ExploreScene extends Phaser.Scene {
  constructor() { super('Explore'); }

  init(data) { this.intro = data.intro !== false; this._leaving = false; }

  create() {
    this.cameras.main.fadeIn(400, 7, 13, 46);
    const s = buildNativity(this);
    const n = app().narrator;
    app().track('explore');
    makeTappable(this, s, () => { this.lastTap = this.time.now; });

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
    doubleTapFullscreen(this);
    watermark(this);

    if (this.intro) this.time.delayedCall(700, () => n.say('ui_preskumaj'));
    void H;
  }
}
