import { W, H, FONT } from '../ui.js';
import { MUSIC_FILE } from '../music.js';

const IMAGES = [
  'bg_sky', 'bg_desert_sky', 'bg_far', 'bg_hill', 'bg_front', 'bg_road', 'bg_town', 'bg_field', 'bg_desert',
  'mastal', 'hostinec', 'dvere', 'palma', 'ohen', 'hviezda', 'ziara', 'luc', 'iskra', 'svetlo',
  'maria', 'jozef', 'pastier1', 'pastier2', 'melichar', 'gaspar', 'baltazar', 'anjel', 'hostinsky',
  'ovecka', 'oslik', 'volcek', 'tava', 'tava_melichar', 'tava_gaspar', 'tava_baltazar', 'oslik_maria',
  'jasle', 'jezisko',
  'btn_play', 'btn_next', 'btn_prev', 'btn_home', 'btn_replay', 'btn_sound', 'btn_mute', 'btn_scene', 'btn_story',
];

export class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  preload() {
    const bar = this.add.graphics();
    this.add.text(W / 2, H / 2 - 70, '★', { fontFamily: FONT, fontSize: '80px', color: '#ffe08a' }).setOrigin(0.5);
    this.load.on('progress', p => {
      bar.clear().fillStyle(0x2a2f6e).fillRoundedRect(W / 2 - 300, H / 2, 600, 24, 12)
        .fillStyle(0xf5c542).fillRoundedRect(W / 2 - 300, H / 2, Math.max(24, 600 * p), 24, 12);
    });
    IMAGES.forEach(k => this.load.svg(k, `assets/img/${k}.svg`));
    // background music: loaded and decoded here so it can start on the first tap
    this.load.audio('music', MUSIC_FILE);
    // list of recorded voice files that exist (see tools/audio-list.mjs)
    this.load.json('voicelist', 'assets/audio/voice/list.json');
    this.load.on('loaderror', f => console.warn('missing asset', f.key));
  }

  create() {
    const list = this.cache.json.get('voicelist') || [];
    if (!list.length) return this.scene.start('Title');
    list.forEach(name => this.load.audio(name.replace(/\.\w+$/, ''), `assets/audio/voice/${name}`));
    this.load.once('complete', () => this.scene.start('Title'));
    this.load.start();
  }
}
