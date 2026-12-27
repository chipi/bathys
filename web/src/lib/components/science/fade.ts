// How blue light fades with depth in three of Jerlov's water types.

export const WAVELENGTH = 475;

// Diffuse attenuation of downward light at 475 nm, per metre: the values that define the water types
// (Austin and Petzold 1986), which the Science article on how far light reaches rests on.
export const WATERS = [
	{ type: 'I', coastal: false, k: 0.0184 },
	{ type: 'III', coastal: false, k: 0.116 },
	{ type: '1', coastal: true, k: 0.17 }
];

// The share left at a depth, the water taken to be the same all the way down.
export const left = (k: number, depth: number) => Math.exp(-k * depth);

export const depthWhere = (k: number, share: number) => -Math.log(share) / k;
