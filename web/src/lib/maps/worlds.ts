// The world maps the site draws. The central meridian is 155 degrees east: the Pacific is whole, and
// the map's edge, at 25 degrees west, falls in mid Atlantic, clear of Africa, South America and
// Iceland (docs/recipes/maps.md says when another is taken). scripts/maps_base.mjs imports this file.
export const WORLD = {
	file: 'world-equal-earth-155e.json',
	centre: 155,
	// Units of a diagram 360 wide, with room for the edge.
	width: 356,
	pad: 2
} as const;
