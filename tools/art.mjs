// Generates all SVG artwork into assets/img/.
// Run: node tools/art.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'img');
mkdirSync(OUT, { recursive: true });

const svg = (w, h, body, defs = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">` +
  (defs ? `<defs>${defs}</defs>` : '') + body + `</svg>`;
const save = (name, w, h, body, defs) => writeFileSync(join(OUT, name + '.svg'), svg(w, h, body, defs));

// ---------- palette ----------
const C = {
  skin: '#f2c9a0', skinDark: '#b07a52', ink: '#2b2233', cheek: '#ff8a8a', mouth: '#8a4b3a',
  gold: '#f5c542', goldDark: '#d49a1c', night: '#141938', hill1: '#2a2f6e', hill2: '#232a5e', hill3: '#1d2350',
  wood: '#6b3f1f', woodLight: '#8a5a33', straw: '#f0c85a', thatch: '#c9954f',
};

// ---------- face ----------
function face(cx = 80, cy = 100, { beard, mustache, skin = C.skin } = {}) {
  let s = '';
  if (beard) s += `<path d="M${cx - 31} ${cy + 2} Q${cx - 28} ${cy + 44} ${cx} ${cy + 50} Q${cx + 28} ${cy + 44} ${cx + 31} ${cy + 2} Q${cx + 20} ${cy + 24} ${cx} ${cy + 25} Q${cx - 20} ${cy + 24} ${cx - 31} ${cy + 2} Z" fill="${beard}"/>`;
  s += `<ellipse cx="${cx - 12}" cy="${cy + 2}" rx="3.8" ry="4.8" fill="${C.ink}"/><ellipse cx="${cx + 12}" cy="${cy + 2}" rx="3.8" ry="4.8" fill="${C.ink}"/>`;
  s += `<circle cx="${cx - 10.8}" cy="${cy}" r="1.4" fill="#fff"/><circle cx="${cx + 13.2}" cy="${cy}" r="1.4" fill="#fff"/>`;
  s += `<circle cx="${cx - 21}" cy="${cy + 13}" r="6" fill="${C.cheek}" opacity=".4"/><circle cx="${cx + 21}" cy="${cy + 13}" r="6" fill="${C.cheek}" opacity=".4"/>`;
  if (mustache) s += `<path d="M${cx - 14} ${cy + 17} Q${cx - 6} ${cy + 10} ${cx} ${cy + 15} Q${cx + 6} ${cy + 10} ${cx + 14} ${cy + 17} Q${cx + 6} ${cy + 20} ${cx} ${cy + 18} Q${cx - 6} ${cy + 20} ${cx - 14} ${cy + 17} Z" fill="${mustache}"/>`;
  s += `<path d="M${cx - 8} ${cy + 17} Q${cx} ${cy + 24} ${cx + 8} ${cy + 17}" stroke="${beard ? '#5a2e22' : C.mouth}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  return s;
}

// ---------- person ----------
// 160 x 300, feet at y≈292, centred x=80
function person(o) {
  const { robe, robe2, skin = C.skin, head, headColor, headColor2, hair = '#5a3a22', beard, mustache,
    item, gift, belt, trim, cape, wings, halo, floating } = o;
  let s = '';
  if (wings) {
    const wing = `<path d="M74 170 Q20 150 6 80 Q30 104 44 104 Q22 80 24 44 Q52 96 62 98 Q50 70 58 46 Q80 110 82 160 Z" fill="#ffffff" stroke="#cfd8f5" stroke-width="3"/>`;
    s += wing + `<g transform="translate(160 0) scale(-1 1)">${wing}</g>`;
  }
  if (halo) s += `<ellipse cx="80" cy="50" rx="30" ry="9" fill="none" stroke="${C.gold}" stroke-width="6"/>`;
  if (head === 'veil') s += `<path d="M40 112 Q34 52 80 50 Q126 52 120 112 L132 210 Q80 192 28 210 Z" fill="${headColor}"/>`;
  if (head === 'cloth') s += `<path d="M42 110 Q38 54 80 52 Q122 54 118 110 L126 168 L34 168 Z" fill="${headColor}"/>`;
  if (cape) s += `<path d="M26 292 Q34 160 80 138 Q126 160 134 292 Z" fill="${cape}"/>`;
  if (item === 'staff' || item === 'crook') {
    s += `<line x1="124" y1="${item === 'crook' ? 70 : 60}" x2="124" y2="292" stroke="#5b3a1e" stroke-width="7" stroke-linecap="round"/>`;
    if (item === 'crook') s += `<path d="M124 72 Q124 46 108 46 Q94 48 96 62" stroke="#5b3a1e" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  }
  // robe
  const bottom = floating ? 'Q104 272 126 292 Q103 280 80 292 Q57 280 34 292' : 'Z';
  if (floating) s += `<path d="M34 292 Q38 170 80 136 Q122 170 126 292 Q103 280 80 292 Q57 280 34 292 Z" fill="${robe}"/>`;
  else s += `<path d="M34 288 Q38 170 80 136 Q122 170 126 288 Z" fill="${robe}"/>`;
  s += `<path d="M80 136 Q122 170 126 ${floating ? 292 : 288} L98 ${floating ? 286 : 288} Q102 200 80 136 Z" fill="${robe2}"/>`;
  void bottom;
  if (trim) s += `<path d="M35 288 L125 288 L124 272 Q80 280 36 272 Z" fill="${trim}"/>`;
  if (belt) s += `<path d="M46 212 Q80 222 114 212 L115 224 Q80 234 45 224 Z" fill="${belt}"/>`;
  if (!floating) s += `<ellipse cx="64" cy="290" rx="13" ry="6" fill="#4a2e1a"/><ellipse cx="96" cy="290" rx="13" ry="6" fill="#4a2e1a"/>`;
  // arms
  if (item === 'staff' || item === 'crook') {
    s += `<path d="M50 150 Q42 192 74 200 L82 186 Q64 180 66 152 Z" fill="${robe}"/>`;
    s += `<circle cx="80" cy="192" r="10" fill="${skin}"/>`;
    s += `<path d="M106 150 Q128 166 124 184 L110 184 Q112 168 98 156 Z" fill="${robe2}"/>`;
    s += `<circle cx="122" cy="186" r="10" fill="${skin}"/>`;
  } else {
    s += `<path d="M50 150 Q44 192 74 202 L82 186 Q64 180 66 152 Z" fill="${robe}"/>`;
    s += `<path d="M110 150 Q116 192 86 202 L78 186 Q96 180 94 152 Z" fill="${robe2}"/>`;
    if (!gift) s += `<ellipse cx="80" cy="192" rx="11" ry="13" fill="${skin}"/>`;
  }
  // head
  s += `<circle cx="80" cy="100" r="34" fill="${skin}"/>`;
  s += face(80, 100, { beard, mustache, skin });
  if (head === 'veil') {
    s += `<path d="M50 96 Q52 74 80 72 Q108 74 110 96 Q96 84 80 86 Q64 84 50 96 Z" fill="${hair}"/>`;
    s += `<path d="M44 106 Q44 60 80 58 Q116 60 116 106 Q112 76 80 74 Q48 76 44 106 Z" fill="${headColor}"/>`;
  } else if (head === 'cloth') {
    s += `<path d="M44 102 Q46 62 80 60 Q114 62 116 102 Q108 80 80 80 Q52 80 44 102 Z" fill="${headColor}"/>`;
    s += `<path d="M46 86 Q80 70 114 86" stroke="${headColor2}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  } else if (head === 'crown') {
    s += `<path d="M47 100 Q46 66 80 66 Q114 66 113 100 Q102 82 80 82 Q58 82 47 100 Z" fill="${hair}"/>`;
    s += `<path d="M52 80 L50 46 L64 60 L80 38 L96 60 L110 46 L108 80 Q80 72 52 80 Z" fill="${C.gold}" stroke="${C.goldDark}" stroke-width="3" stroke-linejoin="round"/>`;
    s += `<circle cx="80" cy="66" r="5" fill="${headColor || '#e0414b'}"/><circle cx="62" cy="70" r="3.5" fill="#3d8ef0"/><circle cx="98" cy="70" r="3.5" fill="#3d8ef0"/>`;
  } else if (head === 'curls') {
    s += `<g fill="${hair}">` + [[52, 84], [60, 72], [72, 66], [86, 65], [99, 71], [108, 82], [48, 98], [112, 98]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11"/>`).join('') + `</g>`;
  } else if (head === 'bald') {
    s += `<path d="M47 96 Q46 82 52 76 Q50 92 56 100 Z M113 96 Q114 82 108 76 Q110 92 104 100 Z" fill="${hair}"/>`;
  }
  // gifts
  if (gift === 'chest') {
    s += `<rect x="58" y="180" width="44" height="30" rx="4" fill="#8a4b1f" stroke="${C.goldDark}" stroke-width="3"/>`;
    s += `<path d="M58 182 Q80 164 102 182 Z" fill="#a85e28" stroke="${C.goldDark}" stroke-width="3"/>`;
    s += `<circle cx="72" cy="174" r="5" fill="${C.gold}"/><circle cx="84" cy="171" r="5" fill="${C.gold}"/><circle cx="92" cy="176" r="4" fill="${C.gold}"/>`;
    s += `<ellipse cx="56" cy="198" rx="9" ry="10" fill="${skin}"/><ellipse cx="104" cy="198" rx="9" ry="10" fill="${skin}"/>`;
  } else if (gift === 'urn') {
    s += `<path d="M66 176 L94 176 Q100 196 88 210 L72 210 Q60 196 66 176 Z" fill="${C.gold}" stroke="${C.goldDark}" stroke-width="3"/>`;
    s += `<rect x="70" y="168" width="20" height="9" rx="3" fill="${C.goldDark}"/>`;
    s += `<path d="M78 166 Q70 150 80 140 Q90 130 82 118" stroke="#e8e4f4" stroke-width="4" fill="none" opacity=".8" stroke-linecap="round"/>`;
    s += `<ellipse cx="62" cy="198" rx="9" ry="10" fill="${skin}"/><ellipse cx="98" cy="198" rx="9" ry="10" fill="${skin}"/>`;
  } else if (gift === 'jar') {
    s += `<path d="M70 172 L90 172 L90 180 Q104 190 98 206 Q80 216 62 206 Q56 190 70 180 Z" fill="#3fa9a0" stroke="#24756f" stroke-width="3"/>`;
    s += `<rect x="68" y="166" width="24" height="8" rx="3" fill="${C.gold}"/>`;
    s += `<ellipse cx="62" cy="198" rx="9" ry="10" fill="${skin}"/><ellipse cx="98" cy="198" rx="9" ry="10" fill="${skin}"/>`;
  }
  return s;
}

const PEOPLE = {
  maria: { robe: '#3f6fd1', robe2: '#3260bd', head: 'veil', headColor: '#8fb4f2', hair: '#6b4024' },
  jozef: { robe: '#8a5a33', robe2: '#764a28', head: 'cloth', headColor: '#d9b77e', headColor2: '#8f6a3a', beard: '#6b4a2e', item: 'staff', belt: '#5b3a1e' },
  pastier1: { robe: '#7c8f4a', robe2: '#6a7c3d', head: 'cloth', headColor: '#e8dcc0', headColor2: '#b34d3a', beard: '#4a3526', item: 'crook', belt: '#5b3a1e' },
  pastier2: { robe: '#c27a3a', robe2: '#a96830', head: 'cloth', headColor: '#f1e6cf', headColor2: '#3f6fd1', item: 'crook', belt: '#6b4a2e' },
  melichar: { robe: '#c23b4a', robe2: '#a8303f', head: 'crown', headColor: '#3d8ef0', hair: '#d8d8d8', beard: '#e6e6e6', gift: 'chest', cape: '#7b2a8a', trim: C.gold },
  gaspar: { robe: '#2f9e6a', robe2: '#26865a', head: 'crown', headColor: '#e0414b', hair: '#7a4a24', gift: 'urn', cape: '#2552a8', trim: C.gold },
  baltazar: { robe: '#7b3fb8', robe2: '#6a35a0', head: 'crown', headColor: '#2f9e6a', hair: '#1e1410', skin: '#a8714a', beard: '#1e1410', gift: 'jar', cape: '#d9822b', trim: C.gold },
  anjel: { robe: '#fbf8ff', robe2: '#e3def5', head: 'curls', hair: '#f3cf6a', wings: true, halo: true, floating: true, belt: C.gold },
  hostinsky: { robe: '#a3683a', robe2: '#8d5a31', head: 'bald', hair: '#6b4a2e', mustache: '#6b4a2e', belt: '#f1e6cf' },
};
for (const [k, o] of Object.entries(PEOPLE)) save(k, 160, 300, person(o));

// ---------- animals ----------
function sheep() {
  return `<rect x="38" y="70" width="10" height="34" rx="4" fill="#3a3350"/><rect x="86" y="70" width="10" height="34" rx="4" fill="#3a3350"/>
  <g fill="#f6f1e4"><circle cx="40" cy="56" r="22"/><circle cx="64" cy="44" r="25"/><circle cx="88" cy="56" r="22"/><circle cx="64" cy="68" r="24"/><circle cx="46" cy="72" r="18"/><circle cx="84" cy="72" r="18"/></g>
  <ellipse cx="112" cy="52" rx="16" ry="20" fill="#3a3350"/>
  <ellipse cx="98" cy="40" rx="11" ry="5" fill="#3a3350" transform="rotate(-25 98 40)"/>
  <circle cx="104" cy="36" r="11" fill="#f6f1e4"/>
  <circle cx="116" cy="48" r="3" fill="#fff"/><circle cx="117" cy="47" r="1.3" fill="#111"/>
  <circle cx="117" cy="62" r="2" fill="#e9a0a0"/>`;
}
save('ovecka', 140, 108, sheep());

function donkey() {
  return `<g fill="#7d828f"><rect x="66" y="150" width="15" height="68" rx="6"/><rect x="92" y="152" width="15" height="66" rx="6"/><rect x="150" y="152" width="15" height="66" rx="6"/><rect x="174" y="150" width="15" height="68" rx="6"/></g>
  <g fill="#3a3540"><rect x="64" y="210" width="19" height="12" rx="4"/><rect x="90" y="210" width="19" height="12" rx="4"/><rect x="148" y="210" width="19" height="12" rx="4"/><rect x="172" y="210" width="19" height="12" rx="4"/></g>
  <path d="M52 120 Q30 140 34 176" stroke="#7d828f" stroke-width="7" fill="none" stroke-linecap="round"/><ellipse cx="34" cy="180" rx="7" ry="11" fill="#3a3540"/>
  <ellipse cx="124" cy="130" rx="80" ry="46" fill="#a3a8b5"/>
  <ellipse cx="124" cy="152" rx="60" ry="22" fill="#c4c8d2"/>
  <path d="M176 120 Q190 84 204 60 L230 74 Q214 110 200 146 Z" fill="#a3a8b5"/>
  <path d="M188 92 Q196 72 206 58" stroke="#4a4550" stroke-width="9" fill="none" stroke-linecap="round"/>
  <ellipse cx="208" cy="36" rx="9" ry="28" fill="#a3a8b5" transform="rotate(-18 208 36)"/><ellipse cx="208" cy="36" rx="4" ry="18" fill="#e9b8c0" transform="rotate(-18 208 36)"/>
  <ellipse cx="226" cy="34" rx="9" ry="28" fill="#a3a8b5" transform="rotate(12 226 34)"/><ellipse cx="226" cy="34" rx="4" ry="18" fill="#e9b8c0" transform="rotate(12 226 34)"/>
  <ellipse cx="226" cy="78" rx="30" ry="24" fill="#a3a8b5" transform="rotate(25 226 78)"/>
  <ellipse cx="244" cy="96" rx="19" ry="15" fill="#d8dbe2"/>
  <circle cx="250" cy="94" r="2.6" fill="#3a3540"/>
  <path d="M236 106 Q244 110 252 105" stroke="#3a3540" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  <ellipse cx="222" cy="70" rx="4.5" ry="5.5" fill="${C.ink}"/><circle cx="223.5" cy="68" r="1.6" fill="#fff"/>`;
}
save('oslik', 270, 226, donkey());

function ox() {
  return `<g fill="#7e5434"><rect x="80" y="150" width="20" height="62" rx="7"/><rect x="108" y="154" width="20" height="58" rx="7"/><rect x="176" y="154" width="20" height="58" rx="7"/><rect x="202" y="150" width="20" height="62" rx="7"/></g>
  <g fill="#3a2a20"><rect x="78" y="204" width="24" height="12" rx="4"/><rect x="106" y="204" width="24" height="12" rx="4"/><rect x="174" y="204" width="24" height="12" rx="4"/><rect x="200" y="204" width="24" height="12" rx="4"/></g>
  <path d="M232 112 Q256 130 250 170" stroke="#7e5434" stroke-width="7" fill="none" stroke-linecap="round"/><ellipse cx="250" cy="174" rx="7" ry="11" fill="#3a2a20"/>
  <ellipse cx="152" cy="120" rx="92" ry="54" fill="#a9754c"/>
  <ellipse cx="160" cy="146" rx="58" ry="22" fill="#c08e62"/>
  <ellipse cx="120" cy="104" rx="26" ry="20" fill="#f3e6d2" opacity=".85"/>
  <path d="M40 58 Q22 44 24 26 Q34 42 50 48 Z" fill="#f3ead8"/><path d="M96 58 Q114 44 112 26 Q102 42 86 48 Z" fill="#f3ead8"/>
  <ellipse cx="34" cy="68" rx="16" ry="8" fill="#a9754c" transform="rotate(-20 34 68)"/><ellipse cx="102" cy="68" rx="16" ry="8" fill="#a9754c" transform="rotate(20 102 68)"/>
  <ellipse cx="68" cy="84" rx="38" ry="36" fill="#a9754c"/>
  <ellipse cx="68" cy="108" rx="28" ry="20" fill="#f0c6b0"/>
  <ellipse cx="58" cy="108" rx="4" ry="5" fill="#8a5a48"/><ellipse cx="78" cy="108" rx="4" ry="5" fill="#8a5a48"/>
  <ellipse cx="54" cy="78" rx="4.5" ry="5.5" fill="${C.ink}"/><ellipse cx="82" cy="78" rx="4.5" ry="5.5" fill="${C.ink}"/>
  <circle cx="55.5" cy="76" r="1.6" fill="#fff"/><circle cx="83.5" cy="76" r="1.6" fill="#fff"/>
  <path d="M60 56 Q68 48 76 56" stroke="#7e5434" stroke-width="5" fill="none" stroke-linecap="round"/>`;
}
save('volcek', 270, 220, ox());

function camel(rider) {
  let s = `<g fill="#b98a4e"><rect x="78" y="160" width="15" height="130" rx="7"/><rect x="104" y="164" width="15" height="126" rx="7"/><rect x="172" y="164" width="15" height="126" rx="7"/><rect x="196" y="160" width="15" height="130" rx="7"/></g>
  <g fill="#8a6234"><ellipse cx="85" cy="290" rx="12" ry="6"/><ellipse cx="111" cy="290" rx="12" ry="6"/><ellipse cx="179" cy="290" rx="12" ry="6"/><ellipse cx="203" cy="290" rx="12" ry="6"/></g>
  <path d="M60 140 Q44 160 48 196" stroke="#b98a4e" stroke-width="7" fill="none" stroke-linecap="round"/>
  <ellipse cx="144" cy="150" rx="88" ry="42" fill="#d6aa68"/>
  <path d="M86 140 Q124 52 180 132 Z" fill="#d6aa68"/>
  <path d="M212 150 Q246 128 248 82 L270 76 Q272 136 230 172 Z" fill="#d6aa68"/>
  <ellipse cx="268" cy="72" rx="30" ry="17" fill="#d6aa68"/>
  <ellipse cx="290" cy="78" rx="10" ry="8" fill="#e8c996"/>
  <ellipse cx="256" cy="58" rx="5" ry="9" fill="#b98a4e" transform="rotate(-30 256 58)"/>
  <ellipse cx="270" cy="66" rx="4" ry="5" fill="${C.ink}"/><circle cx="271.4" cy="64.4" r="1.5" fill="#fff"/>
  <path d="M286 86 Q292 88 296 84" stroke="#8a6234" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
  if (rider) {
    s += `<g transform="translate(76 -78) scale(.78)" clip-path="url(#cut)">${person(rider)}</g>`;
  }
  s += `<path d="M80 136 Q132 92 186 136 L180 166 Q132 150 86 166 Z" fill="#c23b4a"/>
  <path d="M86 160 Q132 146 180 160" stroke="${C.gold}" stroke-width="6" fill="none"/>
  <g fill="${C.gold}"><circle cx="96" cy="170" r="4"/><circle cx="116" cy="164" r="4"/><circle cx="136" cy="162" r="4"/><circle cx="156" cy="164" r="4"/><circle cx="174" cy="170" r="4"/></g>`;
  return s;
}
const cut = `<clipPath id="cut"><rect x="0" y="0" width="160" height="222"/></clipPath>`;
save('tava', 310, 300, camel(null));
const up = (b, dy) => `<g transform="translate(0 ${dy})">${b}</g>`;
save('tava_melichar', 310, 370, up(camel(PEOPLE.melichar), 70), cut);
save('tava_gaspar', 310, 370, up(camel(PEOPLE.gaspar), 70), cut);
save('tava_baltazar', 310, 370, up(camel(PEOPLE.baltazar), 70), cut);

// Mary riding the donkey
save('oslik_maria', 270, 276, up(
  donkey() + `<g transform="translate(64 -66) scale(.72)" clip-path="url(#cut)">${person(PEOPLE.maria)}</g>` +
  `<path d="M70 104 Q124 80 176 104 L172 132 Q124 118 74 132 Z" fill="#c9954f"/><path d="M74 128 Q124 114 172 128" stroke="#8a5a33" stroke-width="4" fill="none"/>`, 50),
  `<clipPath id="cut"><rect x="0" y="0" width="160" height="224"/></clipPath>`);

// ---------- manger ----------
function manger(baby) {
  let s = '';
  if (baby) s += `<circle cx="110" cy="70" r="70" fill="url(#halo)"/>`;
  s += `<g stroke="#5a3418" stroke-width="10" stroke-linecap="round"><line x1="50" y1="80" x2="88" y2="146"/><line x1="88" y1="80" x2="50" y2="146"/><line x1="132" y1="80" x2="170" y2="146"/><line x1="170" y1="80" x2="132" y2="146"/></g>`;
  s += `<path d="M30 70 L190 70 L172 118 L48 118 Z" fill="#8a5a33"/><path d="M30 70 L190 70 L186 80 L34 80 Z" fill="#a8703f"/>`;
  s += `<line x1="44" y1="96" x2="176" y2="96" stroke="#6b3f1f" stroke-width="3"/>`;
  s += `<path d="M22 74 Q40 50 58 64 Q74 44 92 60 Q110 40 128 58 Q146 42 162 60 Q182 48 198 74 Z" fill="${C.straw}"/>`;
  s += `<g stroke="#d8a83a" stroke-width="3" stroke-linecap="round"><line x1="40" y1="70" x2="30" y2="58"/><line x1="180" y1="70" x2="192" y2="58"/><line x1="110" y1="62" x2="112" y2="48"/></g>`;
  if (baby) {
    s += `<ellipse cx="116" cy="58" rx="42" ry="18" fill="#fbf4e6"/><path d="M92 52 Q116 70 150 54" stroke="#e8dcc4" stroke-width="3" fill="none"/><path d="M104 46 Q120 62 146 48" stroke="#e8dcc4" stroke-width="3" fill="none"/>`;
    s += `<circle cx="82" cy="50" r="17" fill="${C.skin}"/>`;
    s += `<path d="M66 46 Q70 30 86 32 Q98 36 98 50 Q88 40 76 42 Z" fill="#fbf4e6"/>`;
    s += `<path d="M74 52 Q77 55 80 52 M86 52 Q89 55 92 52" stroke="${C.ink}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
    s += `<circle cx="74" cy="58" r="3.5" fill="${C.cheek}" opacity=".45"/><circle cx="92" cy="58" r="3.5" fill="${C.cheek}" opacity=".45"/>`;
    s += `<path d="M80 60 Q83 63 86 60" stroke="${C.mouth}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  }
  return s;
}
const haloDef = `<radialGradient id="halo"><stop offset="0" stop-color="#fffbe6"/><stop offset=".55" stop-color="#fff1b0" stop-opacity=".7"/><stop offset="1" stop-color="#fff1b0" stop-opacity="0"/></radialGradient>`;
save('jasle', 220, 150, manger(false));
save('jezisko', 220, 150, manger(true), haloDef);

// ---------- stable ----------
save('mastal', 600, 460, `
  <rect x="60" y="150" width="480" height="310" fill="url(#warm)"/>
  <g stroke="#9c5a2a" stroke-width="3" opacity=".3"><line x1="60" y1="200" x2="540" y2="200"/><line x1="60" y1="250" x2="540" y2="250"/><line x1="60" y1="300" x2="540" y2="300"/><line x1="60" y1="350" x2="540" y2="350"/></g>
  <path d="M60 430 Q300 400 540 430 L540 460 L60 460 Z" fill="${C.straw}" opacity=".9"/>
  <g stroke="#d8a83a" stroke-width="3" stroke-linecap="round"><line x1="100" y1="440" x2="92" y2="428"/><line x1="200" y1="432" x2="206" y2="420"/><line x1="380" y1="432" x2="372" y2="420"/><line x1="480" y1="440" x2="488" y2="428"/></g>
  <rect x="44" y="150" width="26" height="310" fill="#5a3418"/><rect x="530" y="150" width="26" height="310" fill="#5a3418"/>
  <rect x="286" y="150" width="20" height="60" fill="#5a3418" opacity=".6"/>
  <path d="M0 176 L300 18 L600 176 L572 190 L300 46 L28 190 Z" fill="${C.wood}"/>
  <path d="M18 172 L300 26 L582 172 L582 200 L300 54 L18 200 Z" fill="${C.thatch}"/>
  <g stroke="#8f6230" stroke-width="4" stroke-linecap="round">
    ${[[70, 160], [130, 128], [190, 96], [250, 64], [350, 64], [410, 96], [470, 128], [530, 160]].map(([x, y], i) => `<line x1="${x}" y1="${y}" x2="${x + (i < 4 ? -10 : 10)}" y2="${y + 26}"/>`).join('')}
  </g>
  <g transform="translate(420 160)"><line x1="0" y1="0" x2="0" y2="30" stroke="#3a2a20" stroke-width="3"/><rect x="-14" y="30" width="28" height="36" rx="6" fill="#3a2a20"/><rect x="-9" y="35" width="18" height="26" rx="4" fill="#ffe08a"/></g>
`, `<radialGradient id="warm" cx=".5" cy=".7" r=".8"><stop offset="0" stop-color="#ffe6a3"/><stop offset=".5" stop-color="#f6b04f"/><stop offset="1" stop-color="#b5622a"/></radialGradient>`);

// ---------- inn ----------
save('hostinec', 420, 420, `
  <rect x="20" y="90" width="380" height="330" fill="#d9b98a"/>
  <path d="M20 90 L400 90 L400 120 L20 120 Z" fill="#b8956a"/>
  <path d="M150 90 A60 60 0 0 1 270 90 Z" fill="#cfa877"/>
  <rect x="50" y="160" width="70" height="70" rx="35" fill="#ffc861"/><rect x="300" y="160" width="70" height="70" rx="35" fill="#ffc861"/>
  <path d="M50 195 L120 195 M85 160 L85 230 M300 195 L370 195 M335 160 L335 230" stroke="#8a5a33" stroke-width="5"/>
  <path d="M155 420 L155 290 Q210 240 265 290 L265 420 Z" fill="#3a2414"/>
  <rect x="166" y="300" width="88" height="120" fill="#ffd27a" opacity=".25"/>
  <path d="M170 128 L250 128 L250 156 L170 156 Z" fill="#8a5a33"/>
  <rect x="181" y="135" width="58" height="14" rx="3" fill="#f0c85a"/>
`);
save('dvere', 110, 135, `<path d="M0 135 L0 50 Q55 -4 110 50 L110 135 Z" fill="#6b3f1f"/><line x1="36" y1="20" x2="36" y2="135" stroke="#5a3418" stroke-width="4"/><line x1="74" y1="20" x2="74" y2="135" stroke="#5a3418" stroke-width="4"/><circle cx="92" cy="86" r="6" fill="${C.gold}"/>`);

// ---------- palm, fire, stars ----------
save('palma', 240, 330, `<path d="M112 330 Q96 220 118 120 L132 120 Q112 220 132 330 Z" fill="#1a2048"/>
  <g transform="translate(124 116)" fill="#1a2048">${[[-100, 20], [-80, 54], [100, 16], [82, 52], [-46, -44], [52, -40], [0, 60], [-104, -10], [104, -12]].map(([dx, dy]) => `<path d="M0 0 Q${dx * 0.5} ${dy - 36} ${dx} ${dy} Q${dx * 0.5} ${dy - 10} 0 0 Z"/>`).join('')}</g>`);
save('ohen', 140, 150, `<g fill="#5a3418"><rect x="14" y="122" width="112" height="16" rx="8" transform="rotate(-12 70 130)"/><rect x="14" y="122" width="112" height="16" rx="8" transform="rotate(12 70 130)"/></g>
  <path d="M70 6 Q110 60 100 96 Q92 128 70 128 Q48 128 40 96 Q30 60 70 6 Z" fill="#ff8a2a"/>
  <path d="M70 46 Q94 84 88 104 Q82 124 70 124 Q58 124 52 104 Q46 84 70 46 Z" fill="#ffc94a"/>
  <path d="M70 80 Q82 100 78 112 Q74 122 70 122 Q66 122 62 112 Q58 100 70 80 Z" fill="#fff3b0"/>`);
save('hviezda', 260, 300, `<g transform="translate(130 120)">
  <path d="M0 -110 L14 -14 L92 0 L14 14 L0 170 L-14 14 L-92 0 L-14 -14 Z" fill="#fff3c4"/>
  <path d="M-34 -34 L0 -9 L34 -34 L9 0 L34 34 L0 9 L-34 34 L-9 0 Z" fill="#ffe08a"/>
  <circle r="18" fill="#fffdf0"/></g>`);
save('ziara', 520, 520, `<circle cx="260" cy="260" r="260" fill="url(#g)"/>`,
  `<radialGradient id="g"><stop offset="0" stop-color="#fff6c8" stop-opacity=".95"/><stop offset=".25" stop-color="#ffd970" stop-opacity=".45"/><stop offset="1" stop-color="#ffd970" stop-opacity="0"/></radialGradient>`);
save('luc', 260, 520, `<path d="M118 0 L0 520 L260 520 L142 0 Z" fill="url(#b)"/>`,
  `<linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".55"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></linearGradient>`);
save('iskra', 48, 48, `<path d="M24 0 L29 19 L48 24 L29 29 L24 48 L19 29 L0 24 L19 19 Z" fill="#fff6c8"/>`);
save('svetlo', 400, 400, `<circle cx="200" cy="200" r="200" fill="url(#w)"/>`,
  `<radialGradient id="w"><stop offset="0" stop-color="#ffc861" stop-opacity=".6"/><stop offset="1" stop-color="#ffc861" stop-opacity="0"/></radialGradient>`);

// ---------- backgrounds (1600 x 900) ----------
const W = 1600, H = 900;
save('bg_sky', W, H, `<rect width="${W}" height="${H}" fill="url(#s)"/>`,
  `<linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070d2e"/><stop offset=".55" stop-color="#1b2766"/><stop offset=".85" stop-color="#4a3f86"/><stop offset="1" stop-color="#7a5a96"/></linearGradient>`);
save('bg_desert_sky', W, H, `<rect width="${W}" height="${H}" fill="url(#s)"/>`,
  `<linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0f33"/><stop offset=".6" stop-color="#2a2a6e"/><stop offset=".9" stop-color="#7a4f7e"/><stop offset="1" stop-color="#b0707a"/></linearGradient>`);

function town(x0, y0, s = 1, col = '#1c2452') {
  const hs = [[0, 20, 60, 50, 1], [60, 5, 50, 65, 0], [115, 15, 70, 55, 1], [180, 0, 45, 72, 0], [230, 12, 64, 58, 1], [290, 20, 50, 48, 0]];
  return `<g transform="translate(${x0} ${y0}) scale(${s})">` + hs.map(([x, y, w, h, d]) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h + 40}" fill="${col}"/>` +
    (d ? `<path d="M${x + w * 0.2} ${y} A${w * 0.3} ${w * 0.3} 0 0 1 ${x + w * 0.8} ${y} Z" fill="${col}"/>` : '') +
    `<rect x="${x + w * 0.35}" y="${y + h * 0.3}" width="9" height="11" rx="4" fill="#ffc861" opacity=".9"/>`).join('') + `</g>`;
}
// far hills with Bethlehem (explore + stable)
save('bg_far', W, H, `<path d="M0 600 Q200 520 420 585 T860 575 T1250 590 T1600 560 L1600 900 L0 900 Z" fill="${C.hill1}"/>${town(60, 540)}`);
save('bg_hill', W, H, `<path d="M0 690 Q300 640 600 700 T1200 690 T1600 680 L1600 900 L0 900 Z" fill="${C.hill2}"/>`);
save('bg_front', W, H, `<path d="M0 900 L0 800 Q200 760 420 790 Q620 820 800 800 Q1000 780 1200 820 Q1400 850 1600 800 L1600 900 Z" fill="${C.night}"/>
  <g fill="#2a3170"><path d="M80 806 l6 -22 l6 22 Z"/><path d="M360 806 l5 -18 l5 18 Z"/><path d="M1080 820 l6 -20 l6 20 Z"/><path d="M1500 812 l5 -18 l5 18 Z"/></g>`);
// road (chapter 1)
save('bg_road', W, H, `<path d="M0 560 Q300 500 600 560 T1200 540 T1600 520 L1600 900 L0 900 Z" fill="${C.hill1}"/>${town(1260, 470, .8)}
  <path d="M0 660 Q400 600 800 650 T1600 620 L1600 900 L0 900 Z" fill="${C.hill2}"/>
  <path d="M0 780 Q400 740 800 770 T1600 750 L1600 900 L0 900 Z" fill="${C.hill3}"/>
  <path d="M0 830 Q400 790 800 815 T1600 795 L1600 840 Q1200 850 800 860 T0 880 Z" fill="#3a3f7e" opacity=".8"/>`);
// town street (chapter 2)
save('bg_town', W, H, `<path d="M0 620 L1600 620 L1600 900 L0 900 Z" fill="${C.hill2}"/>
  ${town(-20, 470, 1.6, '#1a2150')}${town(1040, 470, 1.6, '#1a2150')}
  <path d="M0 790 L1600 790 L1600 900 L0 900 Z" fill="#3b3570"/>
  <g fill="#4a4382">${Array.from({ length: 20 }, (_, i) => `<rect x="${i * 84 + (i % 2) * 20}" y="${812 + (i % 3) * 22}" width="56" height="14" rx="7"/>`).join('')}</g>`);
// field (chapter 4)
save('bg_field', W, H, `<path d="M0 640 Q300 590 700 640 T1600 610 L1600 900 L0 900 Z" fill="${C.hill1}"/>
  <path d="M0 740 Q500 690 1000 740 T1600 720 L1600 900 L0 900 Z" fill="#26306a"/>
  <path d="M0 840 Q400 800 800 830 T1600 810 L1600 900 L0 900 Z" fill="${C.night}"/>
  <g fill="#323b80">${Array.from({ length: 26 }, (_, i) => `<path d="M${i * 64 + 10} ${790 + (i % 4) * 10} l5 -20 l5 20 Z"/>`).join('')}</g>`);
// desert (chapter 5)
save('bg_desert', W, H, `<path d="M0 640 Q250 560 520 630 Q800 690 1100 610 Q1350 560 1600 620 L1600 900 L0 900 Z" fill="#5a3f6e"/>
  <path d="M0 740 Q300 680 640 740 Q960 800 1280 720 Q1460 690 1600 720 L1600 900 L0 900 Z" fill="#7a5070"/>
  <path d="M0 850 Q400 800 800 840 T1600 820 L1600 900 L0 900 Z" fill="#3a2a50"/>`);

// ---------- UI ----------
const btnDefs = `<radialGradient id="b" cx=".4" cy=".35"><stop offset="0" stop-color="#ffe9a0"/><stop offset=".7" stop-color="#f5b83d"/><stop offset="1" stop-color="#d98c1f"/></radialGradient>`;
const round = (inner, r = 60) => `<circle cx="${r + 6}" cy="${r + 6}" r="${r}" fill="url(#b)"/><circle cx="${r + 6}" cy="${r + 6}" r="${r - 3}" fill="none" stroke="#fff6d6" stroke-width="5" opacity=".7"/><g transform="translate(${r + 6} ${r + 6})">${inner}</g>`;
save('btn_play', 212, 212, round(`<path d="M-30 -48 L54 0 L-30 48 Z" fill="#fffdf4" stroke="#fffdf4" stroke-width="12" stroke-linejoin="round"/>`, 100), btnDefs);
save('btn_next', 132, 132, round(`<path d="M-14 -30 L22 0 L-14 30" stroke="#fffdf4" stroke-width="14" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`), btnDefs);
save('btn_prev', 132, 132, round(`<path d="M14 -30 L-22 0 L14 30" stroke="#fffdf4" stroke-width="14" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`), btnDefs);
save('btn_home', 132, 132, round(`<path d="M-30 4 L0 -26 L30 4 M-20 -4 L-20 28 L20 28 L20 -4" stroke="#fffdf4" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`), btnDefs);
save('btn_replay', 132, 132, round(`<path d="M22 -14 A26 26 0 1 0 26 8" stroke="#fffdf4" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M8 -26 L28 -18 L18 2" stroke="#fffdf4" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`), btnDefs);
const speaker = `<path d="M-28 -12 L-14 -12 L4 -28 L4 28 L-14 12 L-28 12 Z" fill="#fffdf4" stroke="#fffdf4" stroke-width="4" stroke-linejoin="round"/>`;
save('btn_sound', 132, 132, round(speaker + `<path d="M14 -14 Q24 0 14 14 M20 -24 Q38 0 20 24" stroke="#fffdf4" stroke-width="6" fill="none" stroke-linecap="round"/>`), btnDefs);
save('btn_mute', 132, 132, round(speaker + `<path d="M14 -12 L34 12 M34 -12 L14 12" stroke="#fffdf4" stroke-width="7" stroke-linecap="round"/>`), btnDefs);
// "go to nativity scene" button: tiny stable
save('btn_scene', 132, 132, round(`<path d="M-34 -2 L0 -30 L34 -2 Z" fill="#fffdf4"/><rect x="-26" y="-2" width="52" height="30" fill="#fffdf4" opacity=".85"/><circle cx="0" cy="-40" r="0" fill="none"/><path d="M0 -52 L4 -44 L12 -42 L4 -38 L0 -30 L-4 -38 L-12 -42 L-4 -44 Z" fill="#fff"/><ellipse cx="0" cy="16" rx="12" ry="7" fill="#d98c1f"/>`), btnDefs);
// "story" button: open book
save('btn_story', 132, 132, round(`<path d="M0 -18 Q-18 -30 -36 -24 L-36 22 Q-18 16 0 28 Q18 16 36 22 L36 -24 Q18 -30 0 -18 Z" fill="#fffdf4"/><line x1="0" y1="-18" x2="0" y2="28" stroke="#d98c1f" stroke-width="4"/>`), btnDefs);

// ---------- app icon ----------
save('icon', 512, 512, `<rect width="512" height="512" fill="url(#s)"/>
  <circle cx="256" cy="150" r="140" fill="url(#g)"/>
  <g transform="translate(256 150) scale(.8)"><path d="M0 -110 L14 -14 L92 0 L14 14 L0 130 L-14 14 L-92 0 L-14 -14 Z" fill="#fff3c4"/><circle r="18" fill="#fffdf0"/></g>
  <path d="M0 430 Q256 380 512 430 L512 512 L0 512 Z" fill="${C.hill3}"/>
  <g transform="translate(106 250) scale(.5)">
    <rect x="60" y="150" width="480" height="310" fill="#f6b04f"/>
    <rect x="44" y="150" width="26" height="310" fill="#5a3418"/><rect x="530" y="150" width="26" height="310" fill="#5a3418"/>
    <path d="M0 176 L300 18 L600 176 L572 190 L300 46 L28 190 Z" fill="${C.wood}"/>
    <path d="M18 172 L300 26 L582 172 L582 200 L300 54 L18 200 Z" fill="${C.thatch}"/>
    <g transform="translate(190 300) scale(1.0)">${manger(true).replace('url(#halo)', '#fff1b0')}</g>
  </g>`,
  `<linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070d2e"/><stop offset="1" stop-color="#4a3f86"/></linearGradient>
   <radialGradient id="g"><stop offset="0" stop-color="#fff6c8" stop-opacity=".9"/><stop offset="1" stop-color="#ffd970" stop-opacity="0"/></radialGradient>`);

console.log('art written to', OUT);
