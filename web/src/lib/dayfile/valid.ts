// The provider's declared range, applied where the browser reads a day, as `read_valid` of
// ocean/bathys_ocean/dayfile.py applies it to every number: a value outside it is missing, so the
// drawn world and the means say the same. A test there holds the two ranges equal.
import { MISSING, type DayData } from './decode';

// In hundredths of a degree, the file's own step: NOAA's `valid_min` and `valid_max`.
export const VALID = { sst: [-300, 4500], anom: [-1200, 1200], err: [0, 1000] } as const;

export const OUT_OF_RANGE = { sst: 1, anom: 2, err: 4 } as const;

export function readValid(day: DayData): DayData {
	const outOfRange = new Uint8Array(day.mask.length);
	const read = { ...day, outOfRange };
	for (const name of ['sst', 'anom', 'err'] as const) {
		const [low, high] = VALID[name];
		const plane = day[name].slice();
		for (let i = 0; i < plane.length; i++) {
			if (plane[i] !== MISSING && (plane[i] < low || plane[i] > high)) {
				plane[i] = MISSING;
				outOfRange[i] |= OUT_OF_RANGE[name];
			}
		}
		read[name] = plane;
	}
	return read;
}
