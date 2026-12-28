import { afterEach, describe, expect, it, vi } from 'vitest';
import {
	countVisits,
	OPT_OUT_KEY,
	reportsAllowed,
	setVisitsCounted,
	visitsCounted
} from './visits.ts';

afterEach(() => vi.unstubAllGlobals());

function store() {
	const held = new Map<string, string>();
	vi.stubGlobal('localStorage', {
		getItem: (key: string) => held.get(key) ?? null,
		setItem: (key: string, value: string) => void held.set(key, value),
		removeItem: (key: string) => void held.delete(key)
	});
	return held;
}

describe('the tracker’s tag', () => {
	function tagFor(domains: string) {
		const added: { src?: string; defer?: boolean; attributes: Record<string, string> }[] = [];
		const doc = {
			createElement: () => {
				const tag = {
					attributes: {} as Record<string, string>,
					setAttribute(name: string, value: string) {
						this.attributes[name] = value;
					}
				};
				return tag;
			},
			head: { append: (tag: (typeof added)[number]) => added.push(tag) }
		};
		const target = {} as Window;
		countVisits(target, doc as unknown as Document, 'a-site', domains);
		return { added, target };
	}

	it('comes from the own address and drops queries, parts and do-not-track visits', () => {
		const { added } = tagFor('');

		expect(added).toHaveLength(1);
		expect(added[0].src).toBe('/s/script.js');
		expect(added[0].attributes).toEqual({
			'data-website-id': 'a-site',
			'data-do-not-track': 'true',
			'data-exclude-search': 'true',
			'data-exclude-hash': 'true',
			'data-before-send': 'bathysBeforeSend'
		});
	});

	it('is held to the named hosts when they are set', () => {
		expect(tagFor('a.test').added[0].attributes['data-domains']).toBe('a.test');
	});

	it('cuts the address and the referrer of what is sent', () => {
		const { target } = tagFor('');
		const send = (target as unknown as { bathysBeforeSend: (t: string, p: object) => object })
			.bathysBeforeSend;

		expect(send('event', { url: 'https://x.test/a?q=1', referrer: '/b#c', title: 't' })).toEqual({
			url: 'https://x.test/a',
			referrer: '/b',
			title: 't'
		});
	});
});

describe('the choice not to be counted', () => {
	it('keeps one key, and removes it again', () => {
		const held = store();

		expect(visitsCounted()).toBe(true);
		expect(setVisitsCounted(false)).toBe(true);
		expect([...held.keys()]).toEqual([OPT_OUT_KEY]);
		expect(OPT_OUT_KEY).toBe('umami.disabled');
		expect(visitsCounted()).toBe(false);
		expect(setVisitsCounted(true)).toBe(true);
		expect(held.size).toBe(0);
	});

	it('says so when the browser allows no storage', () => {
		vi.stubGlobal('localStorage', undefined);

		expect(visitsCounted()).toBeNull();
		expect(setVisitsCounted(false)).toBe(false);
	});
});

describe('the same choice and the fault reports', () => {
	it('stops them while the key is there', () => {
		store();

		expect(reportsAllowed()).toBe(true);
		setVisitsCounted(false);
		expect(reportsAllowed()).toBe(false);
		setVisitsCounted(true);
		expect(reportsAllowed()).toBe(true);
	});

	it('leaves them where the browser allows no storage, since nothing can have been chosen', () => {
		vi.stubGlobal('localStorage', undefined);

		expect(reportsAllowed()).toBe(true);
	});
});
