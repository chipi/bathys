import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { listed, type SnapshotDataset } from './snapshot.ts';

export const prerender = true;

// Read here and never imported: an imported file is inlined whole into the page's client script,
// uncleared datasets with it. The variable lets a test build with rows of its own.
function read(): Record<string, SnapshotDataset[]> {
	const named = process.env.BATHYS_DATASETS;
	const path = resolve(named || 'src/lib/data/datasets.json');
	// The snapshot is optional, but a file that was asked for by name is not.
	if (!named && !existsSync(path)) return {};
	return { [path]: JSON.parse(readFileSync(path, 'utf8')) };
}

export const load = () => ({ snapshot: listed(read()) });
