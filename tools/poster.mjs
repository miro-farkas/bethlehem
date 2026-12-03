// Renders tools/poster.html to an A4 landscape PDF and a 300 dpi PNG.
//   (local server running in the project folder)
//   node tools/poster.mjs [baseUrl] [outDir]
import { spawn, spawnSync } from 'node:child_process';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const BASE = process.argv[2] || 'http://127.0.0.1:8765/';
const OUT = process.argv[3] || 'docs';
const BROWSER = process.env.BROWSER || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const PORT = 9336;
const profile = mkdtempSync(join(tmpdir(), 'betlehem-smoke-'));
const proc = spawn(BROWSER, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, '--no-first-run', '--mute-audio', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let targets;
for (let i = 0; i < 50; i++) { try { targets = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); break; } catch { await sleep(200); } }
const ws = new WebSocket(targets.find(t => t.type === 'page').webSocketDebuggerUrl);
await new Promise(r => ws.addEventListener('open', r, { once: true }));
let id = 0; const waiting = new Map();
ws.addEventListener('message', ev => { const m = JSON.parse(ev.data); if (m.id && waiting.has(m.id)) { waiting.get(m.id)(m); waiting.delete(m.id); } });
const send = (method, params = {}) => new Promise(r => { const i = ++id; waiting.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });

try {
  await send('Page.enable');
  await send('Network.setCacheDisabled', { cacheDisabled: true });
  // 297 mm at 300 dpi = 3508 px wide
  await send('Emulation.setDeviceMetricsOverride', { width: 1600, height: 1131, deviceScaleFactor: 3508 / 1600, mobile: false });
  await send('Page.navigate', { url: new URL('tools/poster.html', BASE).href });
  for (let t = 0; t < 30000; t += 200) {
    const r = await send('Runtime.evaluate', { expression: 'document.body?.dataset.ready', returnByValue: true });
    if (r.result?.result?.value === '1') break; await sleep(200);
  }
  await sleep(500);
  const png = await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: 1600, height: 1131, scale: 1 } });
  writeFileSync(join(OUT, 'plagat-a4.png'), Buffer.from(png.result.data, 'base64'));
  const pdf = await send('Page.printToPDF', { landscape: false, printBackground: true, preferCSSPageSize: true, paperWidth: 11.69, paperHeight: 8.27, marginTop: 0, marginBottom: 0, marginLeft: 0, marginRight: 0 });
  writeFileSync(join(OUT, 'plagat-a4.pdf'), Buffer.from(pdf.result.data, 'base64'));
  console.log('saved', join(OUT, 'plagat-a4.png'), 'and', join(OUT, 'plagat-a4.pdf'));
} finally {
  ws.close();
  if (process.platform === 'win32') {
    const dir = profile.replace(/'/g, "''");
    spawnSync('powershell', ['-NoProfile', '-Command', `Get-CimInstance Win32_Process -Filter "Name='msedge.exe'" | Where-Object { $_.CommandLine -like '*${dir}*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }`], { stdio: 'ignore' });
  } else proc.kill();
}
