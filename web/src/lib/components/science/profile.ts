// Temperature against depth, read out of the table of a part, so that the words and the diagram
// cannot differ. A table is laid out one of two ways: places and months down the side with a column
// for each depth, or depths down the side with a column for each place. Anything else stops the
// build, rather than leaving a diagram out or guessing at a number.

export interface Table {
	head: string[];
	rows: string[][];
}

export interface Reading {
	depth: number;
	temperature: number;
	// The table's own words for the temperature.
	stated: string;
}

export interface Series {
	place: string;
	month: string | null;
	readings: Reading[];
}

const SAME_PLACE = 'The same place';

function depthOf(cell: string): number {
	if (/^(surface|at the surface)$/i.test(cell)) return 0;
	const found = /^(?:At )?([\d,]+) m$/.exec(cell);
	if (!found) throw new Error(`no depth in the table cell '${cell}'`);
	return Number(found[1].replaceAll(',', ''));
}

function reading(depth: number, cell: string): Reading {
	const found = /^([−-]?\d+(?:\.\d+)?) °C$/.exec(cell);
	if (!found) throw new Error(`no temperature in the table cell '${cell}'`);
	return { depth, temperature: Number(found[1].replace('−', '-')), stated: cell };
}

export function series(table: Table | null): Series[] {
	if (table?.head[0] === 'Depth') {
		return table.head.slice(1).map((place, k) => ({
			place,
			month: null,
			readings: table.rows.map((row) => reading(depthOf(row[0]), row[k + 1]))
		}));
	}
	if (table?.head[0] === 'Place' && table.head[1] === 'Month') {
		const depths = table.head.slice(2).map(depthOf);
		let last = '';
		return table.rows.map(([place, month, ...cells]) => {
			if (!place.startsWith(SAME_PLACE)) last = place;
			return { place: last, month, readings: depths.map((d, k) => reading(d, cells[k])) };
		});
	}
	throw new Error('a temperature diagram needs a part with a table of temperatures at depths');
}

// The place without its position, for a key.
export const shortName = (place: string) => place.replace(/ \([^)]*\)$/, '');

// A depth as the articles write it.
export const metres = (depth: number) => depth.toLocaleString('en-GB');
