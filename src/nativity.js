import { W, H, app, addSky, addStar, img, bob, sparkles, hop, wiggle } from './ui.js';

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
  scene.add.image(800, 775, 'mastal').setOrigin(0.5, 1).setScale(1.15, 0.95); // wide enough for the ox and donkey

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
  s.ovecka1 = img(scene, 195, 885, 'ovecka', 0.7); // clear of the back button
  s.ovecka2 = img(scene, 505, 875, 'ovecka', 0.65, true);
  s.melichar = img(scene, 1175, 835, 'melichar', 0.85);
  s.gaspar = img(scene, 1295, 845, 'gaspar', 0.85);
  s.baltazar = img(scene, 1415, 838, 'baltazar', 0.85);
  return s;
}

// Every figure reacts to a tap with a small animation and its narrated line.
// Used by the explore scene and by the last story chapter once it has ended.
export function makeTappable(scene, s, onTap = () => {}) {
  const m = app().music, n = app().narrator;
  const glow = (t, scale = 1.06) => scene.tweens.add({ targets: t, scale: t.scale * scale, duration: 180, yoyo: true });
  const bow = t => scene.tweens.add({ targets: t, angle: -10, duration: 350, yoyo: true, hold: 400 });

  const actions = {
    jezisko: [s.jezisko, t => { glow(t); sparkles(scene, t.x, t.y - 80, 16, 140); m.chime(); }],
    maria: [s.maria, t => scene.tweens.add({ targets: t, angle: 5, duration: 500, yoyo: true, repeat: 1, ease: 'Sine.inOut' })],
    jozef: [s.jozef, t => hop(scene, t, 25)],
    anjel: [s.anjel, t => { sparkles(scene, t.x, t.y - 120, 20, 180); m.choir(); scene.tweens.add({ targets: t, scale: t.scale * 1.1, duration: 300, yoyo: true }); }],
    hviezda: [s.hviezda, t => {
      m.sparkle();
      scene.tweens.add({ targets: t, angle: t.angle + 360, duration: 1200, ease: 'Cubic.inOut' });
      for (let i = 0; i < 8; i++) scene.time.delayedCall(i * 120, () => sparkles(scene, 800, 140 + i * 75, 5, 60));
    }],
    pastieri: [[s.pastier1, s.pastier2], ts => ts.forEach((t, i) => scene.time.delayedCall(i * 150, () => hop(scene, t, 30)))],
    melichar: [s.melichar, t => { bow(t); sparkles(scene, t.x, t.y - 110, 10, 90); }],
    gaspar: [s.gaspar, t => { bow(t); sparkles(scene, t.x, t.y - 110, 10, 90); }],
    baltazar: [s.baltazar, t => { bow(t); sparkles(scene, t.x, t.y - 110, 10, 90); }],
    tava: [s.tava, t => wiggle(scene, t, 3)],
    oslik: [s.oslik, t => wiggle(scene, t, 5), 'zvuk_oslik'],
    volcek: [s.volcek, t => wiggle(scene, t, 5), 'zvuk_volcek'],
    ovecka: [[s.ovecka1, s.ovecka2], ts => ts.forEach(t => hop(scene, t, 35)), 'zvuk_ovecka'],
    betlehem: [s.betlehem, t => sparkles(scene, t.x, t.y, 14, 160)],
  };

  let busy = 0;
  for (const [id, [target, anim, sound]] of Object.entries(actions)) {
    const targets = Array.isArray(target) ? target : [target];
    targets.forEach(t => {
      t.setInteractive({ useHandCursor: true });
      t.on('pointerdown', async (p, lx, ly, ev) => {
        ev?.stopPropagation();
        onTap(id);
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
  scene.input.on('pointerdown', (p, over) => {
    if (over.length) return;
    sparkles(scene, p.worldX, p.worldY, 6, 60);
    m.sparkle();
  });
}
