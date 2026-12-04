// Anonymous visitor counting with GoatCounter (goatcounter.com): no cookies,
// no personal data, so no consent banner is needed. The dashboard shows
// visits, unique visitors, devices and these events:
//   first-visit   this device opens the app for the first time
//   return-visit  this device comes back on a later day
//   story-start   the Play button was pressed
//   chapter-1..6  how far into the story children get
//   explore       the explore mode was opened
// Offline, or before CODE is set, nothing is sent and nothing breaks.

const CODE = 'bethlehem'; // the site code chosen at goatcounter.com, e.g. 'betlehem'

const enabled = /^[a-z0-9-]+$/.test(CODE) && CODE !== 'GOATCOUNTER_CODE';
const queue = [];
const sent = new Set();
let ready = false;

function flush() {
  if (!ready || !window.goatcounter?.count) return;
  while (queue.length) {
    const name = queue.shift();
    try { window.goatcounter.count({ path: name, title: name, event: true }); } catch (e) { /* ignore */ }
  }
}

// Count an event once per app start.
export function track(name) {
  if (!enabled || sent.has(name)) return;
  sent.add(name);
  queue.push(name);
  flush();
}

function visitEvent() {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const first = localStorage.getItem('betlehem.firstVisit');
    const lastDay = localStorage.getItem('betlehem.lastVisit');
    localStorage.setItem('betlehem.lastVisit', today);
    if (!first) { localStorage.setItem('betlehem.firstVisit', today); track('first-visit'); }
    else if (lastDay !== today) track('return-visit');
  } catch (e) { /* storage blocked: skip */ }
}

if (enabled) {
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://gc.zgo.at/count.js';
  s.dataset.goatcounter = `https://${CODE}.goatcounter.com/count`;
  s.onload = () => { ready = true; flush(); };
  document.head.appendChild(s);
  visitEvent();
}
