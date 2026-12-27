// The share card of a page that has no picture it may offer: our own drawing, the name of the site
// on a sea that darkens with depth, three depth lines under it. Drawn into the build, so that no
// picture is committed.

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { png } from './png.mjs';
import { CARD } from './share-facts.mjs';

const TOP = [11, 42, 58];
const FLOOR = [5, 11, 20];
const INK = [230, 244, 247];
const ACCENT = [242, 184, 75];

// The letters, as strokes: x-height 100 above a baseline at 0.
/** @typedef {[number, number, number, number]} Stroke from one point to another */
const line = (
	/** @type {number} */ x1,
	/** @type {number} */ y1,
	/** @type {number} */ x2,
	/** @type {number} */ y2
) => /** @type {Stroke[]} */ ([[x1, y1, x2, y2]]);
/**
 * A part of a circle, anticlockwise from one angle in degrees to another, as short strokes.
 * @param {number} x
 * @param {number} y
 * @param {number} r
 * @param {number} from
 * @param {number} to
 * @returns {Stroke[]}
 */
const arc = (x, y, r, from, to) =>
	Array.from({ length: 24 }, (_, k) => {
		const at = (/** @type {number} */ n) => ((from + ((to - from) * n) / 24) * Math.PI) / 180;
		return [
			x + r * Math.cos(at(k)),
			y + r * Math.sin(at(k)),
			x + r * Math.cos(at(k + 1)),
			y + r * Math.sin(at(k + 1))
		];
	});
const bowl = arc(48, 50, 48, 0, 360);
/** @type {[number, Stroke[]][]} */
const LETTERS = [
	[96, [...line(0, 160, 0, 0), ...bowl]],
	[96, [...bowl, ...line(96, 100, 96, 0)]],
	[55, [...line(18, 140, 18, 28), ...arc(46, 28, 28, 180, 270), ...line(0, 100, 52, 100)]],
	[80, [...line(0, 160, 0, 0), ...arc(40, 60, 40, 0, 180), ...line(80, 60, 80, 0)]],
	[90, [...line(0, 100, 45, 0), ...line(90, 100, 25, -55)]],
	[56, [...arc(28, 75, 25, 35, 270), ...arc(28, 25, 25, -145, 90)]]
];
const GAP = 34;
const SCALE = 1.1;

/**
 * @typedef {{ from: number[], to: number[], half: number, colour: number[], strength: number }} Painted
 */
function strokes() {
	const across = LETTERS.reduce((sum, [width]) => sum + width + GAP, -GAP);
	let x = (CARD.width - across * SCALE) / 2;
	/** @type {Painted[]} */
	const found = [];
	for (const [width, parts] of LETTERS) {
		for (const [x1, y1, x2, y2] of parts) {
			found.push({
				from: [x + x1 * SCALE, 330 - y1 * SCALE],
				to: [x + x2 * SCALE, 330 - y2 * SCALE],
				half: 7,
				colour: INK,
				strength: 1
			});
		}
		x += (width + GAP) * SCALE;
	}
	for (const [k, depth] of [455, 505, 555].entries()) {
		const at = (/** @type {number} */ n) => [n, depth + 14 * Math.sin(n / 110 + k * 1.7)];
		for (let n = 0; n < CARD.width; n += 12) {
			found.push({
				from: at(n),
				to: at(n + 12),
				half: 2,
				colour: k ? INK : ACCENT,
				strength: k ? 0.35 / k : 0.9
			});
		}
	}
	return found;
}

/**
 * Paints one stroke onto the pixels, softened at its edge.
 * @param {Buffer} pixels
 * @param {Painted} stroke
 */
function paint(pixels, { from: [x1, y1], to: [x2, y2], half, colour, strength }) {
	const [dx, dy] = [x2 - x1, y2 - y1];
	const length = dx * dx + dy * dy || 1;
	const lowX = Math.max(0, Math.floor(Math.min(x1, x2) - half - 1));
	const highX = Math.min(CARD.width - 1, Math.ceil(Math.max(x1, x2) + half + 1));
	const lowY = Math.max(0, Math.floor(Math.min(y1, y2) - half - 1));
	const highY = Math.min(CARD.height - 1, Math.ceil(Math.max(y1, y2) + half + 1));
	for (let y = lowY; y <= highY; y += 1) {
		for (let x = lowX; x <= highX; x += 1) {
			const t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / length));
			const away = Math.hypot(x - x1 - t * dx, y - y1 - t * dy);
			const cover = Math.max(0, Math.min(1, half + 0.5 - away)) * strength;
			if (!cover) continue;
			const at = (y * CARD.width + x) * 3;
			for (let c = 0; c < 3; c += 1) {
				// The stronger of two strokes wins where they cross, so that no joint shows.
				const under = pixels[at + c];
				const over = Math.round(under + (colour[c] - under) * cover);
				pixels[at + c] = Math.max(under, over);
			}
		}
	}
}

/** @param {string} to */
export function writeShareCard(to) {
	const pixels = Buffer.alloc(CARD.width * CARD.height * 3);
	for (let y = 0; y < CARD.height; y += 1) {
		const row = TOP.map((from, c) => Math.round(from + ((FLOOR[c] - from) * y) / CARD.height));
		pixels.fill(Buffer.from(row), y * CARD.width * 3, (y + 1) * CARD.width * 3);
	}
	for (const stroke of strokes()) paint(pixels, stroke);
	mkdirSync(dirname(to), { recursive: true });
	writeFileSync(to, png(CARD.width, CARD.height, pixels));
}
