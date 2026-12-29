export const DARK_INK = '#050b14';

const light = (hex: string) => {
	const [r, g, b] = [1, 3, 5]
		.map((at) => parseInt(hex.slice(at, at + 2), 16) / 255)
		.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
	const [low, high] = [light(a), light(b)].sort((x, y) => x - y);
	return (high + 0.05) / (low + 0.05);
};

// The lettering of an operator's chip: white where the dark ink is under 4.5:1 on its colour.
export const inkOn = (colour: string): '#ffffff' | undefined =>
	contrast(colour, DARK_INK) < 4.5 ? '#ffffff' : undefined;
