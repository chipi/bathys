// Brings the pictures that content/pictures.json and content/graphics.json name from the mock-up into
// static/media/, which git ignores. A file the mock-up does not hold is skipped and counted.
//
//   node web/scripts/pictures.mjs

import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const web = join(dirname(fileURLToPath(import.meta.url)), '..');
const from = join(web, 'mockup');
const to = join(web, 'static', 'media');

const files = new Set(
	['pictures', 'graphics'].flatMap((name) =>
		Object.values(JSON.parse(readFileSync(join(web, '..', 'content', `${name}.json`), 'utf8'))).map(
			(record) => record.file
		)
	)
);

let skipped = 0;
for (const file of files) {
	const source = join(from, file);
	if (!existsSync(source)) {
		skipped += 1;
		continue;
	}
	mkdirSync(dirname(join(to, file)), { recursive: true });
	copyFileSync(source, join(to, file));
}
console.log(`pictures: ${files.size - skipped} copied, ${skipped} missing`);
