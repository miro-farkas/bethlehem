import { W, H } from './ui.js';
import { Narrator } from './narrator.js';
import { Music } from './music.js';
import { BootScene } from './scenes/BootScene.js';
import { TitleScene } from './scenes/TitleScene.js';
import { StoryScene } from './scenes/StoryScene.js';
import { ExploreScene } from './scenes/ExploreScene.js';

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: W,
  height: H,
  backgroundColor: '#070d2e',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  input: { activePointers: 3 },
  render: { antialias: true },
  scene: [BootScene, TitleScene, StoryScene, ExploreScene],
});

let muted = false;
try { muted = localStorage.getItem('betlehem.muted') === '1'; } catch (e) { /* ignore */ }

window.APP = {
  game,
  narrator: new Narrator(game),
  music: null,
  muted,
  // call from a user gesture: starts audio on iOS/Android
  unlock() {
    this.narrator.unlock();
    this.music.start();
  },
  setMuted(m) {
    this.muted = m;
    try { localStorage.setItem('betlehem.muted', m ? '1' : '0'); } catch (e) { /* ignore */ }
    game.sound.mute = m;
    this.narrator.setMuted(m);
    this.music.setMuted(m);
  },
};

game.events.once('ready', () => {
  APP.music = new Music(game);
  APP.setMuted(muted);
});

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js'));
}
