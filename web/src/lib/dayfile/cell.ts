import { LAND, MISSING, type DayData } from './decode';

export interface Cell {
	// The centre of the cell, longitude from -180 to 180.
	lat: number;
	lon: number;
	land: boolean;
	// Degrees C; null where the file has no value.
	sst: number | null;
	anom: number | null;
	err: number | null;
	// Ice cover in percent; null on land.
	ice: number | null;
}

export function cellAt(day: DayData, lat: number, lon: number): Cell {
	const south = day.lat0 - day.step / 2;
	const row = Math.min(Math.max(Math.floor((lat - south) / day.step), 0), day.rows - 1);
	const col = Math.floor((((lon % 360) + 360) % 360) / day.step) % day.cols;
	const i = row * day.cols + col;
	const value = (plane: Int16Array) => (plane[i] === MISSING ? null : plane[i] / day.scale);
	const centre = day.lon0 + col * day.step;
	const land = day.mask[i] === LAND;
	return {
		lat: day.lat0 + row * day.step,
		lon: centre >= 180 ? centre - 360 : centre,
		land,
		sst: value(day.sst),
		anom: value(day.anom),
		err: value(day.err),
		ice: land ? null : day.mask[i]
	};
}
