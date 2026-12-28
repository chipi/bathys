// The base data of the site's maps, derived from Natural Earth's 1:110m land (web/src/lib/maps/README.md).
//
//   node scripts/maps_base.mjs [<ne_110m_land.geojson>]
//
// With the provider's file: checks it and writes web/src/lib/maps/land-110m.json. With or without it:
// projects that file for each world map the site draws.

import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { landPath, outlinePath, worldFrame } from '../web/src/lib/maps/project.ts';
import { WORLD } from '../web/src/lib/maps/worlds.ts';

const SHA256 = '9e0729ee253ca7d7a5c4ae9395fb1902264c5377c52e224d13dd85010e2835d9';
const maps = join(dirname(fileURLToPath(import.meta.url)), '..', 'web', 'src', 'lib', 'maps');
const source = process.argv[2];

if (source) {
	const bytes = readFileSync(source);
	const found = createHash('sha256').update(bytes).digest('hex');
	if (found !== SHA256) throw new Error(`maps_base: ${source} is not the recorded file (${found})`);
	const round = (value) => Math.round(value * 100) / 100;
	// Longitude and latitude to 0.01 degree (about 1 km), far finer than the 1:110m line itself. A
	// GeoJSON ring repeats its first point at its end; the copy is dropped.
	const polygons = JSON.parse(bytes).features.flatMap(({ geometry }) =>
		(geometry.type === 'MultiPolygon' ? geometry.coordinates : [geometry.coordinates]).map(
			(polygon) => polygon.map((ring) => ring.slice(0, -1).flat().map(round))
		)
	);
	writeFileSync(join(maps, 'land-110m.json'), `${JSON.stringify({ polygons })}\n`);
}

const { polygons } = JSON.parse(readFileSync(join(maps, 'land-110m.json'), 'utf-8'));
const { file, width, centre, pad } = WORLD;
const frame = worldFrame(width, centre, pad);
writeFileSync(
	join(maps, file),
	`${JSON.stringify({ land: landPath(polygons, frame), outline: outlinePath(frame) })}\n`
);
console.log(`maps_base: ${polygons.length} polygons, ${file} written`);
