// The cards of the pictures that the built pages name as their share pictures (RFC-020): which to
// make and the credit each carries. scripts/share_cards.py draws them, with Pillow.

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DRAWN, PICTURE_CARDS } from './share-facts.mjs';

/**
 * @typedef {{ file: string, author_or_credit?: string, licence?: string, licence_id?: string }} Held
 * @typedef {{ pictures: Record<string, Held>, graphics: Record<string, Held> }} Records
 */

/**
 * @param {string} content
 * @returns {Records}
 */
export function readRecords(content) {
	const read = (/** @type {string} */ name) =>
		JSON.parse(readFileSync(join(content, `${name}.json`), 'utf8'));
	return { pictures: read('pictures'), graphics: read('graphics') };
}

/**
 * A drawing's record names no author: it is ours. The terms of a render of others' data are a
 * sentence, and its author line already names them.
 * @param {Held} record
 */
export function creditLine({ author_or_credit: author, licence, licence_id }) {
	const terms = licence_id === 'providers-terms' ? '' : licence || DRAWN.licence;
	return [author || DRAWN.author, terms].filter(Boolean).join(' · ');
}

/**
 * @param {{ images: string[] }[]} pages
 * @param {string} site
 * @param {Records} records
 * @param {string} media the folder of the pictures' files
 * @param {string} build
 */
export function cardJobs(pages, site, { pictures, graphics }, media, build) {
	const prefix = `${site}${PICTURE_CARDS}`;
	const named = new Set(
		pages.flatMap((page) => page.images).filter((image) => image.startsWith(prefix))
	);
	return [...named].map((address) => {
		const name = decodeURIComponent(address.slice(prefix.length));
		const id = name.replace(/\.jpg$/, '');
		const record = Object.hasOwn(pictures, id) ? pictures[id] : graphics[id];
		if (!record) throw new Error(`share: a page names the card of '${id}', which no record holds`);
		return {
			source: join(media, record.file),
			to: join(build, PICTURE_CARDS, name),
			credit: creditLine(record)
		};
	});
}

/** @param {ReturnType<typeof cardJobs>} jobs */
export function makeCards(jobs) {
	const repo = fileURLToPath(new URL('../..', import.meta.url));
	// The same choice as the Makefile's CONTENT_PYTHON: Pillow stands in one of the two.
	const venv = join(repo, 'ocean', '.venv', 'bin', 'python');
	execFileSync(existsSync(venv) ? venv : 'python3', [join(repo, 'scripts', 'share_cards.py')], {
		input: JSON.stringify(jobs),
		stdio: ['pipe', 'inherit', 'inherit']
	});
}
