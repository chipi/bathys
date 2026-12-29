// Brings the pictures that content/pictures.json and content/graphics.json name from the pictures
// folder (the mock-up, unless set otherwise) into static/media/, which git ignores, with their stored
// sizes. A file that folder does not hold is skipped and counted. Nothing is encoded here: the sizes
// are made once by scripts/picture_ladder.py (make pictures-sizes) and kept beside the pictures. A
// picture whose sizes are missing or out of date is named, and the site shows it as it is.
//
//   node web/scripts/pictures.mjs

import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { contentDir, picturesDir, reportRoots } from './roots.mjs';

const web = join(dirname(fileURLToPath(import.meta.url)), '..');
reportRoots();
const from = picturesDir();
const to = join(web, 'static', 'media');
const manifest = join(web, 'src', 'lib', 'pictures.gen.json');
const indexFile = join(from, 'img', 'ladder.json');
const index = existsSync(indexFile) ? JSON.parse(readFileSync(indexFile, 'utf8')) : null;

const files = [
	...new Set(
		['pictures', 'graphics'].flatMap((name) =>
			Object.values(JSON.parse(readFileSync(join(contentDir(), `${name}.json`), 'utf8'))).flatMap(
				(record) => (record.narrow ? [record.file, record.narrow.file] : [record.file])
			)
		)
	)
].sort();

function bring(file) {
	const source = join(from, file);
	const copy = join(to, file);
	if (existsSync(copy) && readFileSync(copy).equals(readFileSync(source))) return;
	mkdirSync(dirname(copy), { recursive: true });
	copyFileSync(source, copy);
}

const sizes = {};
const stale = [];
let skipped = 0;
for (const file of files) {
	if (!existsSync(join(from, file))) {
		skipped += 1;
		continue;
	}
	bring(file);
	if (!index) continue;
	const entry = index[file];
	const current =
		entry &&
		entry.sha256 ===
			createHash('sha256')
				.update(readFileSync(join(from, file)))
				.digest('hex') &&
		entry.widths.every((width) => existsSync(join(from, `${file}.${width}.webp`)));
	if (!current) {
		stale.push(file);
		continue;
	}
	for (const width of entry.widths) bring(`${file}.${width}.webp`);
	sizes[`/media/${file}`] = [...entry.size, entry.widths];
}

if (index) {
	if (stale.length) {
		console.log(
			`pictures: ${stale.length} without current sizes (make pictures-sizes): ${stale.join(', ')}`
		);
	}
	mkdirSync(dirname(manifest), { recursive: true });
	writeFileSync(manifest, `${JSON.stringify(sizes)}\n`);
} else {
	rmSync(manifest, { force: true });
	console.log(
		`pictures: no stored sizes in ${from} (make pictures-sizes); the pages show the originals`
	);
}
const without = index ? `${stale.length} without current sizes` : 'no stored sizes';
console.log(`pictures: ${files.length - skipped} brought, ${skipped} missing, ${without}`);
