import { readFileSync, readdirSync } from 'node:fs';
import { parse, type AST } from 'svelte/compiler';
import { render } from 'svelte/server';
import { describe, expect, it, vi } from 'vitest';
import { globe } from '#lib/strings/index.ts';
import Page from './+page.svelte';

const engine = vi.hoisted(() => ({ loaded: false }));
vi.mock('cesium', () => {
	engine.loaded = true;
	return {};
});
vi.mock('cesium/Build/Cesium/Widgets/CesiumWidget/CesiumWidget.css', () => ({}));

const sources = (readdirSync('src', { recursive: true }) as string[])
	.filter((file) => /\.(ts|svelte)$/.test(file) && !file.endsWith('.test.ts'))
	.map((file) => ({ file, code: readFileSync(`src/${file}`, 'utf8') }));

const having = (pattern: RegExp) =>
	sources.filter(({ code }) => pattern.test(code)).map(({ file }) => file);

describe('the Globe page as prerendered', () => {
	const html = render(Page).body;
	const buttons = [...html.matchAll(/<button[^>]*>.*?<\/button>/gs)].map((m) => m[0]);
	const button = (name: string) =>
		buttons.filter((b) => b.includes(`aria-label="${name}"`) || b.includes(`>${name}</button>`));

	it('offers the six views and the view controls', () => {
		const { zoomIn, zoomOut, reset, northUp } = globe.controls;

		for (const name of [...Object.values(globe.views), zoomIn, zoomOut, reset, northUp]) {
			expect(button(name), name).toHaveLength(1);
		}
		expect(Object.keys(globe.views)).toHaveLength(6);
	});

	it('says how high the reader is, and whose render it is', () => {
		expect(html).toContain('11,800 km');
		expect(html).toContain('href="/data#map-cesium"');
		expect(html).toContain(globe.credits.names.cesium);
	});

	it('names no provider before the manifest is read', () => {
		expect(html).not.toContain('GEBCO');
		expect(html).not.toContain('EMODnet');
	});

	it('carries none of the engine', () => {
		expect(engine.loaded).toBe(false);
	});
});

type Node = AST.Fragment['nodes'][number];

const nodes = (from: Node[]): Node[] =>
	from.flatMap((node) => [
		node,
		...(node.type === 'RegularElement' ? nodes(node.fragment.nodes) : [])
	]);

const attribute = (node: Node, name: string) => {
	if (node.type !== 'RegularElement') return undefined;
	const found = node.attributes.find((a) => a.type === 'Attribute' && a.name === name);
	if (found?.type !== 'Attribute' || found.value === true) return undefined;
	return [found.value]
		.flat()
		.map((part) => (part.type === 'Text' ? part.data : ''))
		.join('');
};

const text = (node: Node): string =>
	node.type === 'Text'
		? node.data
		: node.type === 'RegularElement'
			? node.fragment.nodes.map(text).join('')
			: '';

describe('the layout of the Globe', () => {
	const page = nodes(parse(render(Page).body, { modern: true }).fragment.nodes);
	const at = (name: string, value: string) =>
		page.findIndex((node) => attribute(node, name) === value);

	it('holds the read-out, the six views and the four controls in one group, in that order', () => {
		const toolbar = page[at('aria-label', globe.toolbar)];
		const inside = nodes([toolbar]);
		const buttons = inside
			.filter((node) => node.type === 'RegularElement' && node.name === 'button')
			.map((node) => attribute(node, 'aria-label') ?? text(node).trim());
		const { zoomIn, zoomOut, reset, northUp } = globe.controls;

		expect(attribute(toolbar, 'role')).toBe('group');
		expect(text(toolbar).trim()).toMatch(/^11,800 km/);
		expect(buttons).toEqual([...Object.values(globe.views), zoomIn, zoomOut, reset, northUp]);
	});

	it('keeps a place for the layers before the globe, and one for the time bar after it', () => {
		const layers = at('data-place', 'layers');
		const stage = at('role', 'application');
		const time = at('data-place', 'time');

		expect(layers).toBeGreaterThan(-1);
		expect(stage).toBeGreaterThan(layers);
		expect(time).toBeGreaterThan(stage);
	});
});

describe('the engine', () => {
	it('is imported by one module alone', () => {
		expect(having(/(from\s+|import\s*\(?\s*)['"](cesium|@cesium\/)/)).toEqual([
			'lib/globe/engine.ts'
		]);
	});

	it('is reached only by a dynamic import, so that its chunk is lazy', () => {
		const statically = /^\s*(import|export)(?!\s+type\b)[^;(]*?['"][^'"]*\/engine(\.ts)?['"]/m;

		expect(having(statically)).toEqual([]);
		expect(having(/import\(\s*['"]#lib\/globe\/engine\.ts['"]\s*\)/)).toHaveLength(1);
	});
});
