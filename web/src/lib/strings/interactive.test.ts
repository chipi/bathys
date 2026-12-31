import { describe, expect, it } from 'vitest';
import { interactive } from './interactive.ts';

describe.each([
	['the chart of the years', interactive.years.evidence],
	['the map of the weeks', interactive.map.evidence]
])('the line under %s', (_, evidence) => {
	it.each(['A made-up record', 'A made-up record, doi:10.0/x.'])(
		'ends the citation "%s" with one full stop',
		(credit) => {
			const line = evidence(credit, '4 March 1999');

			expect(line).toContain(`${credit.replace(/\.$/, '')}. Data to 4 March 1999.`);
			expect(line).not.toContain('..');
		}
	);
});
