const circle = (x: number, y: number, r: number) =>
	`M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;

const globe = `${circle(24, 24, 16)}M8 24h32M24 8c-7 6-7 26 0 32M24 8c7 6 7 26 0 32`;
const links = `${circle(12, 14, 4)}${circle(36, 14, 4)}${circle(24, 36, 4)}M15 16l7 16M33 16l-7 16M16 14h16`;
const pin = `M24 6a12 12 0 0 1 12 12c0 9-12 24-12 24S12 27 12 18A12 12 0 0 1 24 6z${circle(24, 18, 4)}`;

// Line drawings on a 48 by 48 grid, one per kind of thing, for where a list has no picture.
export const ICONS: Record<string, string> = {
	ship: 'M6 30h36l-5 8H11zM14 30V20h14v10M18 20v-6h6v6M32 30v-6l6-2',
	hov: `${circle(24, 24, 10)}M14 24h-6M34 24h6M24 34v6${circle(24, 24, 3)}`,
	rov: 'M13 18h22v14H13zM24 18V6M13 32l-4 6M35 32l4 6',
	auv: 'M8 24c0-4 6-7 16-7s16 3 16 7-6 7-16 7-16-3-16-7zM40 24l5-4v8z',
	tow: `M6 10l14 14M18 22h24v12H18z${circle(26, 28, 2.5)}${circle(35, 28, 2.5)}M22 34v5M38 34v5`,
	habitat: `M8 32h32M12 32V22a12 6 0 0 1 24 0v10M18 32v6M30 32v6${circle(20, 24, 2)}${circle(28, 24, 2)}`,
	exp: 'M24 6v36M24 8l14 6-14 6M10 42h28',
	cruise: 'M6 30h36l-5 8H11zM14 30V20h14v10M4 42c4-3 8-3 12 0s8 3 12 0 8-3 12 0',
	prog: globe,
	igo: globe,
	gov: 'M6 20l18-10 18 10zM10 20v16M18 20v16M30 20v16M38 20v16M6 38h36',
	inst: 'M6 20l18-8 18 8-18 8zM14 24v10c6 4 14 4 20 0V24',
	found: 'M24 40s-14-8-14-19a8 8 0 0 1 14-5 8 8 0 0 1 14 5c0 11-14 19-14 19z',
	net: links,
	community: links,
	pin
};
