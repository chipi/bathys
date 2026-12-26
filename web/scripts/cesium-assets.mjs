// Copies the files the globe's engine loads at run time (its workers, textures and decoders) into
// static/cesium/<version>/, which git ignores, so that they are served from our own origin. The
// version is in the address: after an upgrade no kept worker meets a new engine.
//
//   node web/scripts/cesium-assets.mjs [directory]

import { cpSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const web = join(dirname(fileURLToPath(import.meta.url)), '..');
const engine = join(web, 'node_modules', 'cesium');
const from = join(engine, 'Build', 'Cesium');
const to = process.argv[2] ?? join(web, 'static', 'cesium');
const { version } = JSON.parse(readFileSync(join(engine, 'package.json'), 'utf8'));

rmSync(to, { recursive: true, force: true });
for (const folder of ['Workers', 'Assets', 'ThirdParty']) {
	cpSync(join(from, folder), join(to, version, folder), { recursive: true });
}
console.log(`engine files copied into static/cesium/${version}/`);
