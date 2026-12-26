import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { load } from '../../routes/atlas/[kind]/[id]/+page.server';
import { content } from './content';
import { all, CONTENT, first } from '../../../tests/body';

const ID = first('asset', all<{ id: string }>('asset')).id;

const copies: string[] = [];

function copyOfContent(): string {
	const root = mkdtempSync(join(tmpdir(), 'bathys-content-'));
	copies.push(root);
	cpSync(CONTENT, root, { recursive: true });
	vi.stubEnv('BATHYS_CONTENT_DIR', root);
	return root;
}

function edit(root: string, path: string, change: (entry: Record<string, unknown>) => void) {
	const file = join(root, path);
	const entry = JSON.parse(readFileSync(file, 'utf8'));
	change(entry);
	writeFileSync(file, JSON.stringify(entry));
}

function page(kind: string, id: string) {
	return load({ params: { kind, id } } as Parameters<typeof load>[0]);
}

afterEach(() => {
	vi.unstubAllEnvs();
	for (const root of copies.splice(0)) rmSync(root, { recursive: true, force: true });
});

describe('content', () => {
	it('loads an entry', () => {
		expect(content().kinds.get('asset')?.get(ID)?.name).toBeTruthy();
		expect(page('asset', ID)).toMatchObject({ placeId: null });
	});

	it('answers 404 for an unknown id', () => {
		expect(() => page('asset', 'no-such-asset')).toThrowError(
			expect.objectContaining({ status: 404 })
		);
	});

	it('refuses a relation to a missing file', () => {
		const root = copyOfContent();
		edit(root, `asset/${ID}.json`, (entry) => {
			const relations = entry.relations as object[];
			relations.push({ relation: 'see_also', to_kind: 'asset', to_id: 'no-such-asset' });
		});
		expect(() => page('asset', ID)).toThrowError('no file for asset/no-such-asset');
	});

	it('refuses a file that breaks its schema', () => {
		const root = copyOfContent();
		edit(root, `asset/${ID}.json`, (entry) => {
			entry.depth = 'deep';
		});
		expect(() => content()).toThrowError(`asset/${ID}.json: schema: /depth`);
	});

	it('refuses a folder that has no schema', () => {
		const root = copyOfContent();
		cpSync(join(root, 'asset'), join(root, 'vessel'), { recursive: true });
		expect(() => content()).toThrowError("folder 'vessel' has no schema");
	});
});
