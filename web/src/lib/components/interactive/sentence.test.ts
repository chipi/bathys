import { describe, expect, it } from 'vitest';
import { listed, sentence, type Said } from './years.ts';

const warmest: Said = {
	text: 'The four warmest whole years of this record are {years}.',
	claim: { kind: 'warmest-years', series: 'ocean', years: [2020, 2023, 2024, 2025] }
};
const level: Said = {
	text: 'In this box the warmest whole years are {years}, level with each other.',
	otherwise: 'In this box the warmest whole year is {years}.',
	claim: { kind: 'warmest-two-level', series: 'coral', years: [2022, 2025] }
};

describe('the sentences of a chart of the years', () => {
	it('writes a run of years as a span, and others as a list', () => {
		expect(listed([2023, 2024, 2025, 2026])).toBe('2023 to 2026');
		expect(listed([2020, 2023, 2024, 2025])).toBe('2020, 2023, 2024 and 2025');
		expect(listed([2024, 2025])).toBe('2024 and 2025');
		expect(listed([2026])).toBe('2026');
	});

	it('says what the content states until the values are in', () => {
		expect(sentence(warmest, undefined, '2026-12-25')).toBe(
			'The four warmest whole years of this record are 2020, 2023, 2024 and 2025.'
		);
	});

	it('says what the bundle names of its own series and kind', () => {
		const named = [{ kind: 'warmest-years', series: 'ocean', years: [2023, 2024, 2025, 2026] }];
		expect(sentence(warmest, named, '2027-01-02')).toBe(
			'The four warmest whole years of this record are 2023 to 2026.'
		);
		expect(sentence(level, named, '2027-01-02')).toContain('2022 and 2025, level');
	});

	it('changes its words when one year stands alone', () => {
		const named = [{ kind: 'warmest-two-level', series: 'coral', years: [2026] }];
		expect(sentence(level, named, '2027-01-02')).toBe(
			'In this box the warmest whole year is 2026.'
		);
	});

	it('names the year of a sentence about one', () => {
		const above: Said = {
			text: 'On most days of {year} the sea was warmer.',
			claim: { kind: 'latest-mostly-above', series: 'ocean', year: 2026 }
		};
		expect(sentence(above, undefined, '2026-12-25')).toBe(
			'On most days of 2026 the sea was warmer.'
		);
	});
});
