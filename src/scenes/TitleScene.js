import { W, H, FONT, app, addSky, addStar, img, button, pulse, soundButton, fadeTo, fullscreen, doubleTapFullscreen, watermark } from '../ui.js';
import { TITLE } from '../texts.js';

export class TitleScene extends Phaser.Scene {
  constructor() { super('Title'); }

  create() {
    this.cameras.main.fadeIn(500, 7, 13, 46);
    addSky(this);
    this.add.image(1200, 190, 'luc').setOrigin(0.5, 0).setScale(1, 0.9);
    addStar(this, 1200, 160, 0.75);
    this.add.image(W / 2, H / 2, 'bg_far');
    [[430, 668, 'tava_melichar'], [530, 663, 'tava_gaspar'], [625, 667, 'tava_baltazar']].forEach(([x, y, k]) =>
      img(this, x, y, k, 0.32).setTintFill(0x161c45));
    this.add.image(W / 2, H / 2, 'bg_hill');
    this.add.image(1200, 650, 'svetlo').setScale(1.6);
    img(this, 960, 720, 'palma', 0.75);
    img(this, 1470, 720, 'palma', 0.85, true);
    this.add.image(1200, 718, 'mastal').setOrigin(0.5, 1).setScale(0.6);
    img(this, 1125, 716, 'maria', 0.5);
    img(this, 1200, 718, 'jezisko', 0.5);
    img(this, 1272, 716, 'jozef', 0.5);
    this.add.image(W / 2, H / 2, 'bg_front');
    img(this, 150, 850, 'ovecka', 0.7);
    img(this, 270, 860, 'ovecka', 0.55, true);
    img(this, 1180, 868, 'ovecka', 0.55, true); // clear of the explore button and the watermark

    this.add.text(380, 290, TITLE, {
      fontFamily: FONT, fontSize: '110px', fontStyle: 'bold', color: '#ffe08a', stroke: '#3a2a6e', strokeThickness: 10,
      shadow: { offsetX: 0, offsetY: 6, color: '#000', blur: 12, fill: true },
    }).setOrigin(0.5);
    this.add.text(380, 400, 'Pre všetky sovičky v škôlke\nvytvorila Alicka s rodinou', {
      fontFamily: FONT, fontSize: '40px', fontStyle: 'bold', color: '#ffffff', align: 'center', lineSpacing: 4,
      stroke: '#3a2a6e', strokeThickness: 6, shadow: { offsetX: 0, offsetY: 3, color: '#000', blur: 8, fill: true },
    }).setOrigin(0.5);

    const play = button(this, 'btn_play', 810, 350, () => {
      app().unlock();
      app().track('story-start');
      // on Android phones go fullscreen with the first tap, so the browser bars don't eat the picture
      if (/Android/i.test(navigator.userAgent) && fullscreen.supported() && !fullscreen.active()) fullscreen.enter();
      fadeTo(this, 'Story', { ch: 0, intro: true });
    }, 1);
    pulse(this, play, 1.08);

    button(this, 'btn_scene', W - 90, H - 90, () => { app().unlock(); fadeTo(this, 'Explore', { intro: true }); }, 0.75);
    soundButton(this);
    doubleTapFullscreen(this);
    watermark(this);
  }
}
