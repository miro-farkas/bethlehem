// Writes assets/audio/voice/list.json with all recorded voice files.
// Run after adding or removing recordings: node tools/audio-list.mjs
import { readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'audio', 'voice');
const files = readdirSync(dir).filter(f => /\.(mp3|m4a|ogg|wav)$/i.test(f)).sort();
writeFileSync(join(dir, 'list.json'), JSON.stringify(files, null, 2) + '\n');
console.log(`${files.length} recordings listed`);
