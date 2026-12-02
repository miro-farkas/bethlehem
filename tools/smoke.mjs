// Headless smoke test: opens the app in headless Edge/Chrome over the DevTools
// protocol (no npm packages needed), walks through every scene, saves
// screenshots and reports console errors.
//
//   python -m http.server 8765        (in the project folder)
//   node tools/smoke.mjs [url] [outDir]
//
// Set BROWSER to the browser binary if Edge is not in the default place.
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const URL_ = process.argv[2] || 'http://127.0.0.1:8765/';
const OUT = process.argv[3] || 'screenshots';
const BROWSER = process.env.BROWSER || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const PORT = 9333;
mkdirSync(OUT, { recursive: true });

const profile = mkdtempSync(join(tmpdir(), 'betlehem-smoke-'));
const proc = spawn(BROWSER, [
  '--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`,
  '--no-first-run', '--mute-audio', '--autoplay-policy=no-user-gesture-required', '--window-size=1600,900', 'about:blank',
], { stdio: 'ignore' });

const sleep = ms => new Promise(r => setTimeout(r, ms));
let targets;
for (let i = 0; i < 50; i++) {
  try { targets = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); break; } catch { await sleep(200); }
}
const page = targets.find(t => t.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise(r => ws.addEventListener('open', r, { once: true }));

let id = 0;
const waiting = new Map();
const problems = [];
ws.addEventListener('message', ev => {
  const m = JSON.parse(ev.data);
  if (m.id && waiting.has(m.id)) { waiting.get(m.id)(m); waiting.delete(m.id); return; }
  if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning', 'assert'].includes(m.params.type)) {
    problems.push(`console.${m.params.type}: ` + m.params.args.map(a => a.value ?? a.description).join(' '));
  }
  if (m.method === 'Runtime.exceptionThrown') {
    const d = m.params.exceptionDetails;
    problems.push('exception: ' + (d.exception?.description || d.text));
  }
  if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') {
    problems.push(`log: ${m.params.entry.text} ${m.params.entry.url || ''}`);
  }
});
const send = (method, params = {}) => new Promise(r => { const i = ++id; waiting.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const js = async expr => {
  const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
  if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description);
  return r.result?.result?.value;
};
const shot = async name => {
  const r = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(join(OUT, name + '.png'), Buffer.from(r.result.data, 'base64'));
  console.log('saved', name);
};
const tap = async (x, y) => {
  for (const type of ['mousePressed', 'mouseReleased']) {
    await send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
  }
};
const scene = () => js(`!window.APP ? "" : APP.game.scene.getScenes(true).map(s => s.sys.settings.key).join(',')`);
const waitScene = async (key, ms = 60000) => {
  for (let t = 0; t < ms; t += 200) { if ((await scene()) === key) return; await sleep(200); }
  throw new Error(`scene ${key} never started (now: ${await scene()})`);
};
const subtitle = () => js(`(() => {
  const s = APP.game.scene.getScenes(true)[0];
  const c = s.children.list.find(o => o.type === 'Container' && o.depth === 200);
  return c ? { alpha: +c.alpha.toFixed(2), text: c.list[1].text } : null;
})()`);

await send('Runtime.enable');
await send('Log.enable');
await send('Page.enable');
await send('Network.enable');
await send('Network.setCacheDisabled', { cacheDisabled: true }); // always test the files on disk
await send('Emulation.setDeviceMetricsOverride', { width: 1600, height: 900, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: URL_ });

try {
  const t0 = Date.now();
  await waitScene('Title');
  console.log(`boot took ${Date.now() - t0} ms`);
  await sleep(1200);
  await shot('00_title');

  // double tap on an empty spot asks for fullscreen (headless browsers refuse
  // the request itself, so count the requests), a single tap doesn't
  await js(`window._fsReq = 0; const _r = Element.prototype.requestFullscreen;
    Element.prototype.requestFullscreen = function (...a) { _fsReq++; return _r.apply(this, a); }; 1`);
  await tap(800, 60); await sleep(600);
  const single = await js('_fsReq');
  await tap(800, 60); await sleep(120); await tap(800, 60); await sleep(300);
  const double = await js('_fsReq') - single;
  console.log('fullscreen requests: single tap', single, 'double tap', double);
  if (single !== 0) problems.push('a single tap asked for fullscreen');
  if (double !== 1) problems.push('double tap did not ask for fullscreen');
  // the picture must fit the screen again after the screen size changes (leaving fullscreen)
  const fit = () => js(`(() => { const r = APP.game.canvas.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)].join('x'); })()`);
  const before = await fit();
  await send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 600, deviceScaleFactor: 1, mobile: false });
  await sleep(1200);
  const small = await fit();
  await send('Emulation.setDeviceMetricsOverride', { width: 1600, height: 900, deviceScaleFactor: 1, mobile: false });
  await sleep(1200);
  const after = await fit();
  console.log('re-fit:', before, '->', small, '->', after);
  if (after !== before) problems.push(`picture did not re-fit after a size change: ${before} -> ${after}`);

  // play button → chapter 1 with the intro line
  await tap(560, 470);
  await waitScene('Story');
  // the recording must start right after the tap, past its slow fade-in
  const music = await js(`({ file: !!APP.music.source, from: +(APP.music.source?.loopStart ?? -1).toFixed(2), gain: +APP.music.master.gain.value.toFixed(3), ctx: APP.music.ctx.state })`);
  console.log('music right after tap:', JSON.stringify(music));
  if (!music.file) problems.push('background music file is not playing: ' + JSON.stringify(music));
  else if (music.from < 3 || music.from > 6) problems.push('music does not skip the fade-in: ' + JSON.stringify(music));
  await sleep(1500);
  const voice = await js(`({ recorded: APP.game.cache.audio.exists('ui_vitaj'), playing: APP.narrator.sound?.key || null })`);
  console.log('voice:', JSON.stringify(voice));
  if (voice.recorded && voice.playing !== 'ui_vitaj') problems.push('recorded intro line is not playing: ' + JSON.stringify(voice));
  await sleep(5000); await shot('01_journey_a');
  await sleep(6000); await shot('01_journey_b');

  const times = { 1: [3500, 8000], 2: [4000, 10000], 3: [6000, 13000], 4: [5000, 15000], 5: [7000, 19000] };
  const names = { 1: 'inn', 2: 'birth', 3: 'shepherds', 4: 'kings', 5: 'manger' };
  for (let ch = 1; ch <= 5; ch++) {
    await tap(1510, 810); // next button
    await sleep(300);
    for (let t = 0; t < 20000; t += 200) { if ((await js(`APP.game.scene.getScene('Story').ch`)) === ch) break; await sleep(200); }
    let last = 0;
    for (const [i, t] of times[ch].entries()) {
      await sleep(t - last); last = t;
      await shot(`0${ch + 1}_${names[ch]}_${'ab'[i]}`);
    }
  }

  // wait for the closing line, then the big button in the middle → explore
  for (let t = 0; t < 20000; t += 250) { if (/dotknúť/.test((await subtitle())?.text || '')) break; await sleep(250); }
  await sleep(1000);
  await shot('06_manger_c');
  // the closing line says the figures can be touched: they must react right here
  await tap(800, 750); // baby Jesus
  await sleep(800);
  const lastTap = await subtitle();
  console.log('tap on last chapter:', JSON.stringify(lastTap));
  if (!/Ježiško/.test(lastTap?.text || '') || lastTap.alpha < 0.9) problems.push('figures not tappable on the last chapter: ' + JSON.stringify(lastTap));
  await shot('06_manger_d_tap');
  await tap(1510, 810); // button to the explore scene
  await waitScene('Explore');
  await sleep(1500); await shot('07_explore');

  // tap two figures quickly one after the other: the second subtitle must stay visible
  await tap(800, 740);   // baby Jesus
  await sleep(1000);
  await tap(1540, 700);  // camel
  await sleep(1000);
  const sub = await subtitle();
  console.log('subtitle after quick taps:', JSON.stringify(sub));
  if (!sub || sub.alpha < 0.9 || !/ťava/.test(sub.text)) problems.push('subtitle hidden after quick second tap: ' + JSON.stringify(sub));
  await shot('08_explore_tap');

  // every tappable figure
  for (const [x, y] of [[255, 350], [690, 650], [912, 650], [800, 120], [250, 700], [1175, 720], [1295, 720], [1415, 720], [650, 640], [955, 640], [195, 855], [240, 590]]) {
    await tap(x, y); await sleep(400);
  }
  await sleep(500);
  await shot('09_explore_after_taps');

  // home → title → play again must work (the title's buttons used to stay dead)
  await tap(80, 80);
  await waitScene('Title');
  await sleep(1000);
  await tap(560, 470);
  await waitScene('Story');
  const ch = await js(`APP.game.scene.getScene('Story').ch`);
  if (ch !== 0) problems.push('replay from title started chapter ' + ch);
  await sleep(1500); await shot('10_replay');
  await tap(80, 80);
  await waitScene('Title');
  await sleep(800);
  await tap(1510, 810); // explore button on the title screen
  await waitScene('Explore');
  console.log('replay from home: ok');
} catch (e) {
  problems.push('smoke test failed: ' + e.message);
  await shot('zz_failure').catch(() => {});
}

console.log(problems.length ? '\nPROBLEMS:\n' + problems.join('\n') : '\nNo console errors.');
ws.close();
// kill the whole browser process tree, or headless Edge helpers stay behind
if (process.platform === 'win32') {
  // Edge re-parents its helpers, so match every process using this test's profile.
  const dir = profile.replace(/'/g, "''");
  spawnSync('powershell', ['-NoProfile', '-Command', `Get-CimInstance Win32_Process -Filter "Name='msedge.exe'" | Where-Object { $_.CommandLine -like '*${dir}*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }`], { stdio: 'ignore' });
}
else proc.kill();
process.exit(problems.length ? 1 : 0);
