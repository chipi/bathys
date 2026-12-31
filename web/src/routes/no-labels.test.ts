// No page says how its text was drafted or reviewed, or when it was checked. The Colophon says once that Bathys is made with AI.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Component } from 'svelte';
import { render } from 'svelte/server';
import { describe, expect, it, vi } from 'vitest';
import { all, CONTENT } from '../../tests/body';

vi.mock('$app/env', () => ({ building: true }));
// A page reads its own address from here, so it is set before each one is drawn.
const at = vi.hoisted(() => ({
	url: new URL('http://localhost/'),
	status: 200,
	state: {},
	data: {},
	params: {} as Record<string, string>
}));
vi.mock('$app/state', () => ({ page: at }));
vi.mock('$app/navigation', () => ({
	afterNavigate: () => {},
	goto: () => {},
	preloadData: () => {}
}));

const LABEL =
	/language model|drafted with|with AI\b|by an independent|independent (scientific )?review|(scientific|independent) reviewer|the reviewer is|not (yet )?reviewed|\bReviewed (on )?[$\d]|\(ADR-\d|this \w+ is a draft|checked against (the )?article|reviewed (against|article)|by the reviewer|\bchecked (on )?(\$\{|\d)/i;

const MONTH =
	'(January|February|March|April|May|June|July|August|September|October|November|December)';

// The day something was checked, in any of the ways a date is written.
const CHECKED = new RegExp(
	`\\bchecked(\\s+on)?:?\\s+(\\d{1,2}\\s+${MONTH}|${MONTH}\\s+\\d|\\d{4}-\\d{2}-\\d{2})`,
	'i'
);

type Params = Record<string, string>;
interface Route {
	load?: (event: { params: Params }) => unknown;
	entries?: () => Params[] | Promise<Params[]>;
}

const pages = import.meta.glob<{ default: Component<Record<string, unknown>> }>([
	'./**/+page.svelte',
	'./**/+page@.svelte'
]);
const loads = import.meta.glob<Route>(['./**/+page.server.ts', './**/+page.ts']);
const layouts = import.meta.glob<Route>('./**/+layout.server.ts');

/** What the layouts above a page give it, from the top down. */
async function above(folder: string, params: Params) {
	const parts = folder.split('/');
	let data = {};
	for (let depth = 1; depth <= parts.length; depth += 1) {
		const layout = await layouts[`.${parts.slice(0, depth).join('/')}/+layout.server.ts`]?.();
		data = { ...data, ...((await layout?.load?.({ params })) ?? {}) };
	}
	return data;
}

/** Every page at every address it is built for, as the build writes it before its scripts run. */
async function* built() {
	for (const [file, page] of Object.entries(pages)) {
		const folder = file.slice(1, file.lastIndexOf('/'));
		const route = await (loads[`.${folder}/+page.server.ts`] ?? loads[`.${folder}/+page.ts`])?.();
		const addresses = folder.includes('[') ? await route?.entries?.() : [{}];
		if (!addresses) continue;
		const { default: drawn } = await page();
		for (const params of addresses) {
			const address = folder.replace(/\[([^\]]+)\]/g, (_, name) => params[name]) || '/';
			at.params = params;
			at.url = new URL(address, 'http://localhost/');
			const data = {
				...(await above(folder, params)),
				...((await route?.load?.({ params })) ?? {})
			};
			const { body } = render(drawn, { props: { data } });
			const said = body
				.replace(/<!--.*?-->/gs, '')
				.replace(/<[^>]+>/g, ' ')
				.replace(/\s+/g, ' ');
			yield { address, folder, said };
		}
	}
}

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

	it('give no built page the day it was checked', async () => {
		const found: string[] = [];
		let drawn = 0;
		for await (const { address, said } of built()) {
			drawn += 1;
			const line = said.match(CHECKED);
			if (line) found.push(`${address}: ${line[0]}`);
		}

		expect(drawn).toBeGreaterThan(Object.keys(pages).length);
		expect(found).toEqual([]);
	}, 120_000);

	it('leave a figure of data the last day its values reach', async () => {
		const dated: string[] = [];
		for (const { id, type, to } of all<{ id: string; type: string; to?: string }>('interactive')) {
			if (type !== 'map' && type !== 'years') continue;
			const day = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' });
			dated.push(`/science/figures/${id}: Data to ${day.format(new Date(to!))}.`);
		}
		const found: string[] = [];
		for await (const { address, said } of built()) {
			const line = said.match(/Data to \d{1,2} \w+ \d{4}\./);
			if (line && address.startsWith('/science/figures/')) found.push(`${address}: ${line[0]}`);
		}

		expect(dated.length).toBeGreaterThan(0);
		expect(found.sort()).toEqual(dated.sort());
	}, 120_000);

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
