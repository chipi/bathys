// The arithmetic of a map of weeks in classes: the colour of each class and where a place stands.

// Class 0 is within a degree of usual and stays clear; 1 to 3 cooler, 4 to 9 warmer
// (ocean/bathys_ocean/interactive_build.py).
export const COLOURS = [
	'',
	'#5f8fb5',
	'#86aecb',
	'#abc8dc',
	'#f6e3c4',
	'#f1c58d',
	'#e89f5d',
	'#d9733b',
	'#c2452d',
	'#96281f'
];
const ALPHA = [0, 190, 190, 190, 205, 205, 205, 205, 205, 205];

const RGBA = COLOURS.map((colour, k) =>
	colour
		? [1, 3, 5].map((i) => parseInt(colour.slice(i, i + 2), 16)).concat(ALPHA[k])
		: [0, 0, 0, 0]
);

/** One frame's classes as the bytes of a picture. */
export function pixels(classes: Uint8Array): Uint8ClampedArray<ArrayBuffer> {
	const out = new Uint8ClampedArray(classes.length * 4);
	for (let k = 0; k < classes.length; k++) out.set(RGBA[classes[k]] ?? RGBA[0], k * 4);
	return out;
}

export interface Box {
	west: number;
	south: number;
	east: number;
	north: number;
}

/** A place as shares of the box's width and height, in per cent. */
export const across = (box: Box, lon: number): number =>
	((lon - box.west) / (box.east - box.west)) * 100;
export const down = (box: Box, lat: number): number =>
	((box.north - lat) / (box.north - box.south)) * 100;
