// The geometry of Snell's window under flat water.

// Sea water's refractive index, as the Science article on light at the surface gives it: about 1.34
// (Quan and Fry 1995: 1.339 at 589 nm and 1.344 at 480 nm, salinity 35, 20 °C).
export const INDEX = 1.34;

// The sun heights whose rays are drawn, in degrees above the horizon.
export const HEIGHTS = [0, 30, 60, 90];

export const radians = (degrees: number) => (degrees * Math.PI) / 180;

// The angle from the vertical, under water, of light from a sun this high.
export const refracted = (height: number) =>
	(Math.asin(Math.cos(radians(height)) / INDEX) * 180) / Math.PI;

// Half the window: the angle of light that skims in from the horizon.
export const HALF = refracted(0);

// How wide the circle on the surface is for an eye this deep.
export const across = (depth: number) => 2 * depth * Math.tan(radians(HALF));
