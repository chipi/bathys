import { describe, expect, it } from 'vitest';
import { findMarks, textRuns, type Tree } from './lens.ts';

const marked = (text: string, ...match: string[][]) =>
	findMarks(
		[text],
		match.map((own) => ({ match: own }))
	).map((hit) => [hit.note, text.slice(hit.start, hit.end)]);

describe('whole words', () => {
	it('does not mark a word inside a longer one', () => {
		expect(
			marked('Argonauts stayed afloat in the ventral pool.', ['argo', 'float', 'vent'])
		).toEqual([]);
		expect(marked('the float, then', ['float'])).toEqual([[0, 'float']]);
		expect(marked('an anomaly', ['anomal'])).toEqual([]);
	});

	it('marks a hyphenated half and a phrase across a line break', () => {
		expect(marked('midnight-blue', ['midnight'])).toEqual([[0, 'midnight']]);
		expect(marked('a protected\n\tarea', ['protected area'])).toEqual([[0, 'protected\n\tarea']]);
	});

	it('holds for patterns with their own alternatives and boundaries', () => {
		expect(marked('ROVs and an ROV', ['\\bROV\\b'])).toEqual([[0, 'ROV']]);
		expect(marked('sanctuaries', ['sanctuar(?:y|ies)'])).toEqual([[0, 'sanctuaries']]);
	});
});

describe('case and diacritics', () => {
	it('are folded on both sides', () => {
		expect(marked('THERMOCLINE', ['thermocline'])).toEqual([[0, 'THERMOCLINE']]);
		expect(marked('El Niño', ['el nino'])).toEqual([[0, 'El Niño']]);
		expect(marked('El Nino', ['El Niño'])).toEqual([[0, 'El Nino']]);
	});

	it('keeps the place in the original where folding changes its length', () => {
		const decomposed = 'Grand Congloue\u0301 wreck';

		expect(marked(decomposed, ['congloue'])).toEqual([[0, 'Congloue\u0301']]);
		expect(marked(decomposed, ['wreck'])).toEqual([[0, 'wreck']]);
		expect(marked('Ærø vent', ['aero'], ['vent'])).toEqual([
			[0, 'Ærø'],
			[1, 'vent']
		]);
	});
});

describe('which match wins', () => {
	it('gives shared words to the longest, whatever the order of the list', () => {
		expect(marked('a crewed submersible', ['submersible'], ['crewed submersible'])).toEqual([
			[1, 'crewed submersible']
		]);
		expect(
			marked('a deep sound channel', ['deep sound'], ['sound channel now?', 'channel'])
		).toEqual([
			[0, 'deep sound'],
			[1, 'channel']
		]);
	});

	it('marks each term once, at its first place in the order of the page', () => {
		const notes = [{ match: ['reef'] }, { match: ['vent'] }];

		expect(findMarks(['a vent', 'a reef by a vent', 'the reef'], notes)).toEqual([
			{ run: 0, note: 1, start: 2, end: 6 },
			{ run: 1, note: 0, start: 2, end: 6 }
		]);
	});
});

interface Node {
	tag?: string;
	attributes?: Record<string, string>;
	text?: string;
	children?: Node[];
}

const tree: Tree<Node> = {
	tag: (node) => node.tag ?? null,
	attribute: (node, name) => node.attributes?.[name] ?? null,
	text: (node) => node.text ?? null,
	children: (node) => node.children ?? []
};

const el = (tag: string, attributes: Record<string, string>, ...children: Node[]): Node => ({
	tag,
	attributes,
	children
});
const say = (text: string): Node => ({ text });
const read = (...children: Node[]) =>
	textRuns(el('main', {}, ...children), tree).map((run) => run.text);

describe('where nothing is marked', () => {
	it.each([
		['a link', el('a', { href: '/x' }, say('vent'))],
		['a heading', el('h2', {}, el('em', {}, say('vent')))],
		['a table heading', el('th', {}, say('vent'))],
		['a button', el('button', {}, say('vent'))],
		['code', el('code', {}, say('vent'))],
		['a navigation', el('nav', {}, say('vent'))],
		['a tab', el('div', { role: 'tab' }, say('vent'))],
		['a drawing', el('svg', {}, el('text', {}, say('vent')))],
		['a credit under a figure', el('figcaption', { class: 'stamp' }, say('vent'))],
		['a credit in a caption', el('figcaption', {}, el('span', { class: 'stamp' }, say('vent')))],
		['the opening picture’s credit', el('p', { class: 'ft-credit stamp' }, say('vent'))],
		['a small credit line', el('small', {}, say('vent'))],
		['a hidden section', el('section', { hidden: '' }, say('vent'))],
		['words only a screen reader has', el('p', { class: 'vh' }, say('vent'))]
	])('is inside %s', (_, node) => {
		expect(read(node, el('p', {}, say('beside')))).toEqual(['beside']);
	});

	it.each([
		['a story card', el('p', { class: 'credit' }, say('vent'))],
		['a card of the Atlas', el('span', { class: 'stamp credit' }, say('vent'))]
	])('leaves out the credit on %s, which stands under no caption', (_, node) => {
		expect(read(node, el('p', {}, say('beside')))).toEqual(['beside']);
	});

	it('reads a caption that is not a credit, and a stamp that is not a caption', () => {
		expect(
			read(el('figcaption', {}, say('caption')), el('p', { class: 'stamp' }, say('s')))
		).toEqual(['caption', 's']);
	});

	it('leaves out what the reader’s screen does not draw', () => {
		const unseen = { ...tree, unseen: (node: Node) => node.attributes?.class === 'gone' };

		expect(textRuns(el('main', {}, el('p', { class: 'gone' }, say('vent'))), unseen)).toEqual([]);
	});
});
