import { cpSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { edit, fixtureContent, removeCopies } from '../../../tests/fixtures/content-copy';
import { content } from './content';
import { schemaCheck } from './schema';

const examples: { schema: string; example: unknown; broken: unknown }[] = JSON.parse(
	readFileSync('tests/fixtures/examples.json', 'utf8')
);

afterEach(removeCopies);

describe('schemas', () => {
	it.each(examples)(
		'$schema accepts its example and rejects a broken one',
		({ schema, example, broken }) => {
			const { check } = schemaCheck();
			expect(() => check(schema, schema, example)).not.toThrow();
			expect(() => check(schema, schema, broken)).toThrowError(`${schema}: schema:`);
		}
	);

	it.each(['type', 'status', 'years'])('refuses a mission without %s', (field) => {
		const root = fixtureContent();
		edit(root, 'mission/test-cruise.json', (mission) => delete mission[field]);
		expect(() => content()).toThrowError(`required property '${field}'`);
	});

	it.each(['entry', 'common', 'written', 'glossary', 'asett'])(
		'refuses a folder named %s, which is no listed kind',
		(folder) => {
			const root = fixtureContent();
			cpSync(join(root, 'asset'), join(root, folder), { recursive: true });
			expect(() => content()).toThrowError(`folder '${folder}' has no schema`);
		}
	);

	it('gives written pieces no place among the entries', () => {
		fixtureContent();
		expect([...content().kinds.keys()].sort()).toEqual([
			'asset',
			'mission',
			'organization',
			'place',
			'species'
		]);
	});

	it('validates a written piece and a single file in the build', () => {
		const root = fixtureContent();
		edit(root, 'story/test-story.json', (story) => delete story.question);
		expect(() => content()).toThrowError('story/test-story.json: schema:');

		const other = fixtureContent();
		edit(other, 'order.json', (order) => delete order.sections);
		expect(() => content()).toThrowError('order.json: schema:');
	});

	it('refuses an entry that links to a written piece with no file', () => {
		const root = fixtureContent();
		edit(root, 'place/test-reef.json', (place) => {
			Object.assign(place, {
				relations: [{ relation: 'see_also', to_kind: 'science-article', to_id: 'none' }]
			});
		});
		expect(() => content()).toThrowError('no file for science-article/none');
	});
});

// The Python check's rule, as the build's own validator reads it.
describe('a stated absence', () => {
	const read = (path: string) => JSON.parse(readFileSync(`../sample/content/${path}`, 'utf8'));
	const unknown = { reason: 'No page read says when it was retired.', sources: [] };
	const reason = 'It drifts, so it has no fixed position.';

	it.each([
		['asset', 'asset/test-sub.json', 'end_year', { end_year_unknown: unknown }],
		['mission', 'mission/test-cruise.json', 'end_year', { end_year_unknown: unknown }],
		['place', 'place/test-reef.json', 'position', { no_position: reason }]
	])('%s: stands alone and never beside the value', (name, path, value, stated) => {
		const { check } = schemaCheck();
		const document = read(path);
		expect(() => check(name, name, { ...document, ...stated })).toThrowError('schema:');
		delete document[value];
		expect(() => check(name, name, { ...document, ...stated })).not.toThrow();
	});
});

// Ajv tracks evaluated fields through a condition: each branch must take what it should and no more.
describe('conditional schemas', () => {
	const read = (path: string) => JSON.parse(readFileSync(`../sample/content/${path}`, 'utf8'));
	const sub = read('asset/test-sub.json');
	const cruise = read('mission/test-cruise.json');
	const year = { year: 2000, sources: [] };
	const full = read('science-article/test-light.json');
	const planned = read('science-article/test-planned.json');

	it.each([
		['asset', { ...sub, end_year: null }],
		['asset', { ...sub, end_year: year }],
		['asset', { ...sub, end_year: undefined }],
		['mission', { ...cruise, status: 'running', end_year: null }],
		['mission', { ...cruise, end_year: undefined }],
		['science-article', full],
		['science-article', planned],
		['science-article', { ...planned, line: 'A line.' }]
	])('%s: takes the valid form and refuses an unknown field', (name, document) => {
		const { check } = schemaCheck();
		const plain = JSON.parse(JSON.stringify(document));
		expect(() => check(name, name, plain)).not.toThrow();
		expect(() => check(name, name, { ...plain, surprise: true })).toThrowError('schema:');
	});

	it.each([
		['mission', { ...cruise, end_year: null }],
		['science-article', { ...planned, sources: full.sources }],
		['science-article', { ...full, sources: [] }],
		['science-article', { ...full, reviewed: true }]
	])('%s: refuses what the condition forbids', (name, document) => {
		expect(() => schemaCheck().check(name, name, document)).toThrowError('schema:');
	});
});

describe('the depth a model brings to side by side', () => {
	const read = (name: string) =>
		JSON.parse(readFileSync(`../sample/content/model/${name}.json`, 'utf8'));
	const without = (field: string) => {
		const model = read('test-sub');
		delete model.lineup[field];
		return model;
	};

	it.each(['depth_m', 'depth_note'])('is refused when what is no ship lacks %s', (field) => {
		expect(() => schemaCheck().check('model', 'model', without(field))).toThrowError(field);
	});

	it('is not asked of a ship, which does not dive', () => {
		const ship = read('test-ship');

		expect(ship.lineup.kind).toBe('ship');
		expect(ship.lineup).not.toHaveProperty('depth_m');
		expect(() => schemaCheck().check('model', 'model', ship)).not.toThrow();
	});
});
