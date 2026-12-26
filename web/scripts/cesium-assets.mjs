// Copies the files the globe's engine loads at run time (its workers, textures and decoders) into
// static/cesium/, which git ignores, so that they are served from our own origin.
//
//   node web/scripts/cesium-assets.mjs

import { cpSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const web = join(dirname(fileURLToPath(import.meta.url)), '..');
const from = join(web, 'node_modules', 'cesium', 'Build', 'Cesium');
const to = join(web, 'static', 'cesium');

rmSync(to, { recursive: true, force: true });
for (const folder of ['Workers', 'Assets', 'ThirdParty']) {
	cpSync(join(from, folder), join(to, folder), { recursive: true });
}
console.log('engine files copied into static/cesium/');
