// Draws a plain placeholder for every picture the sample's records name, into the folder that
// BATHYS_PICTURES_DIR names, so that no picture file is committed. web/scripts/pictures.mjs then
// brings them in as it brings any picture. A file whose name starts "missing-" is left out on
// purpose: the sample holds records whose file is not there.
//
//   BATHYS_CONTENT_DIR=sample/content BATHYS_PICTURES_DIR=.build/sample-pictures \
//     node web/scripts/sample-pictures.mjs

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve, sep } from 'node:path';
import { crc32 } from 'node:zlib';
import { png } from './png.mjs';
import { contentDir, picturesDir, REPO, reportRoots } from './roots.mjs';

reportRoots();
const to = picturesDir();
// A store's pictures carry the index of their sizes; without a setting only the sample's own folder
// is written to.
const own = to === resolve(REPO, '.build', 'sample-pictures');
if (existsSync(join(to, 'img', 'ladder.json')) || (!process.env.BATHYS_PICTURES_DIR && !own)) {
	console.error('sample-pictures: set BATHYS_PICTURES_DIR, so that no real picture is overwritten');
	process.exit(2);
}

// One colour throughout.
const plain = (width, height, colour) =>
	png(width, height, Buffer.alloc(width * height * 3, Buffer.from(colour)));

const files = new Set(
	['pictures', 'graphics'].flatMap((name) =>
		Object.values(JSON.parse(readFileSync(join(contentDir(), `${name}.json`), 'utf8'))).flatMap(
			(record) => (record.narrow ? [record.file, record.narrow.file] : [record.file])
		)
	)
);

let made = 0;
for (const file of files) {
	if (basename(file).startsWith('missing-')) continue;
	const path = join(to, file);
	if (!path.startsWith(to + sep)) throw new Error(`sample-pictures: ${file} leaves the folder`);
	const tone = crc32(Buffer.from(file));
	mkdirSync(dirname(path), { recursive: true });
	writeFileSync(path, plain(1600, 900, [40 + (tone & 63), 80 + ((tone >> 8) & 63), 120]));
	made += 1;
}
console.log(`sample-pictures: ${made} drawn, ${files.size - made} left missing on purpose`);
