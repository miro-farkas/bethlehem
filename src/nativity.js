import { W, H, addSky, addStar, img, bob } from './ui.js';

// The full nativity scene. Returns named sprites so scenes can animate them.
export function buildNativity(scene) {
  const s = {};
  addSky(scene);
  const st = addStar(scene, 800, 120, 0.85);
  s.hviezda = st.star; s.ziara = st.glow;
  s.luc = scene.add.image(800, 190, 'luc').setOrigin(0.5, 0).setScale(1.5, 0.95).setAlpha(0.9);
  scene.add.image(W / 2, H / 2, 'bg_far');
  s.betlehem = scene.add.zone(240, 590, 380, 130);
  scene.add.image(W / 2, H / 2, 'bg_hill');
  img(scene, 470, 730, 'palma', 0.9);
  img(scene, 1135, 730, 'palma', 0.95, true);
  s.svetlo = scene.add.image(800, 620, 'svetlo').setScale(2);
  scene.tweens.add({ targets: s.svetlo, alpha: 0.7, duration: 2200, yoyo: true, repeat: -1 });
  scene.add.image(800, 775, 'mastal').setOrigin(0.5, 1).setScale(0.95);

  // ox and donkey stand at the sides so Mary and Joseph don't hide them
  s.volcek = img(scene, 610, 735, 'volcek', 0.5, true);
  s.oslik = img(scene, 992, 735, 'oslik', 0.5, true);
  s.maria = img(scene, 712, 775, 'maria', 0.8);
  s.jezisko = img(scene, 800, 778, 'jezisko', 0.75);
  s.jozef = img(scene, 890, 775, 'jozef', 0.8);

  s.anjel = img(scene, 255, 430, 'anjel', 0.75);
  bob(scene, s.anjel, 14, 1800);

  scene.add.image(W / 2, H / 2, 'bg_front');

  s.tava = img(scene, 1530, 790, 'tava', 0.72, true);
  s.pastier1 = img(scene, 250, 830, 'pastier1', 0.85);
  s.pastier2 = img(scene, 385, 840, 'pastier2', 0.85);
  s.ovecka1 = img(scene, 120, 862, 'ovecka', 0.75);
  s.ovecka2 = img(scene, 505, 875, 'ovecka', 0.65, true);
  s.melichar = img(scene, 1175, 835, 'melichar', 0.85);
  s.gaspar = img(scene, 1295, 845, 'gaspar', 0.85);
  s.baltazar = img(scene, 1415, 838, 'baltazar', 0.85);
  return s;
}
