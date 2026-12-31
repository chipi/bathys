// No page says how its text was drafted or reviewed. The Colophon says once that Bathys is made with AI.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../tests/body';

const LABEL =
	/language model|drafted with|with AI\b|by an independent|independent (scientific )?review|(scientific|independent) reviewer|the reviewer is|not (yet )?reviewed|\bReviewed (on )?[$\d]|\(ADR-\d|this \w+ is a draft|checked against (the )?article|reviewed (against|article)|by the reviewer/i;

// The content writes of other people's reviews, so only words about our own are looked for there.
const OURS =
	/drafted with|by the reviewer|independent scientific review|reviewed (against its sources|article)|checked against (the )?article/i;

// Our own writing named as what a drawing was judged against.
const OWN = /\bthe article\b|\barticle['’]s|source pack|reviewed|checked against/i;

const STRINGS = 'src/lib/strings';

function strings(value: unknown, key = ''): string[] {
	// A record's author, tool and file are its provenance, which no page prints as a label.
	if (['by', 'tool', 'file'].includes(key)) return [];
	if (typeof value === 'string') return [value];
	if (!value || typeof value !== 'object') return [];
	return Object.entries(value).flatMap(([name, inner]) => strings(inner, name));
}

describe('lines about drafting and review', () => {
	it('stand in no words of the site but the one paragraph of the Colophon', () => {
		const found = readdirSync(STRINGS)
			.filter((name) => name.endsWith('.ts') && !name.endsWith('.test.ts'))
			.flatMap((name) =>
				readFileSync(join(STRINGS, name), 'utf8')
					.split('\n')
					.filter((line) => !line.trim().startsWith('//') && LABEL.test(line))
					.map((line) => `${name}: ${line.trim()}`)
			);

		expect(found).toHaveLength(1);
		expect(found[0]).toMatch(/^data\.ts: ai: 'Bathys is made with AI/);
	});

	it('stand in no text of the content', () => {
		const found = readdirSync(CONTENT, { recursive: true, encoding: 'utf8' })
			.filter((name) => name.endsWith('.json'))
			.flatMap((name) =>
				strings(JSON.parse(readFileSync(join(CONTENT, name), 'utf8')))
					.filter((text) => OURS.test(text))
					.map((text) => `${name}: ${text.slice(-120)}`)
			);

		expect(found).toEqual([]);
	});

	// Credits prints what a drawing was checked against, which the sweep above leaves out as `file`.
	it('stand in no drawing credit, which names only outside references', () => {
		const drawings: Record<string, { reference?: { file?: string } }> = JSON.parse(
			readFileSync(join(CONTENT, 'graphics.json'), 'utf8')
		);
		const found = Object.entries(drawings)
			.filter(([, record]) => OWN.test(record.reference?.file ?? ''))
			.map(([id, record]) => `${id}: ${record.reference?.file}`);

		expect(found).toEqual([]);
	});
});
