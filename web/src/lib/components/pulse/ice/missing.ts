// The one colour of the ice that is usually there and now is not: the map, its key and the six seas
// take it from here, and the page's words its name. Not orange, which is heat on the Heat view.
export const MISSING = { name: 'violet', hex: '#a183de' };

const channels = [1, 3, 5].map((i) => parseInt(MISSING.hex.slice(i, i + 2), 16));
export const MISSING_RGB = channels as [number, number, number];
// The line of the usual edge and of the seas' usual: the same colour, lighter.
export const EDGE_RGB = channels.map((c) => Math.round(c + (255 - c) * 0.55)) as [
	number,
	number,
	number
];
export const EDGE = `rgb(${EDGE_RGB})`;
