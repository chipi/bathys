import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { vi } from 'vitest';

const copies: string[] = [];

// The schemas are the real ones; the data files are the small set beside this file, or none.
export function fixtureContent({ empty = false } = {}): string {
	const root = mkdtempSync(join(tmpdir(), 'bathys-content-'));
	copies.push(root);
	cpSync('../content/_schema', join(root, '_schema'), { recursive: true });
	if (!empty) cpSync('tests/fixtures/content', root, { recursive: true });
	vi.stubEnv('BATHYS_CONTENT_DIR', root);
	return root;
}

export function edit(
	root: string,
	path: string,
	change: (document: Record<string, never>) => void
) {
	const file = join(root, path);
	const document = JSON.parse(readFileSync(file, 'utf8'));
	change(document);
	writeFileSync(file, JSON.stringify(document));
}

export function removeCopies() {
	vi.unstubAllEnvs();
	for (const root of copies.splice(0)) rmSync(root, { recursive: true, force: true });
}
