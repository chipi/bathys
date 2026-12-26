// The six sides of the mock-up (web/mockup/data/heroes-views.json): each the point of the planet faced.
export const VIEWS = [
	{ id: 'atlantic', lon: -35, lat: 25 },
	{ id: 'americas', lon: -95, lat: 12 },
	{ id: 'northpacific', lon: -140, lat: 40 },
	{ id: 'southpacific', lon: -145, lat: -40 },
	{ id: 'indopacific', lon: 115, lat: 5 },
	{ id: 'africa', lon: 25, lat: -25 }
] as const;

export type ViewId = (typeof VIEWS)[number]['id'];

export const HOME_VIEW: ViewId = 'atlantic';
export const HOME_ALTITUDE_KM = 11_800;
export const MIN_ALTITUDE_KM = 2;
export const MAX_ALTITUDE_KM = 25_000;

/** The height after zooming by `factor`: above 1 comes closer, below 1 goes further. */
export const zoomedHeight = (km: number, factor: number) =>
	Math.min(MAX_ALTITUDE_KM, Math.max(MIN_ALTITUDE_KM, km / factor));

const number = (value: number, digits = 0) =>
	new Intl.NumberFormat('en-GB', { maximumFractionDigits: digits }).format(value);

export function altitudeText(km: number): string {
	if (km >= 1000) return `${number(Math.round(km / 100) * 100)} km`;
	if (km >= 9.95) return `${number(km)} km`;
	if (km >= 1) return `${number(km, 1)} km`;
	return `${number(Math.round(km * 100) * 10)} m`;
}
