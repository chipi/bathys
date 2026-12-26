import { listed, type SnapshotDataset } from './snapshot.ts';

export const prerender = true;

// A pattern that matches no file is an empty object: the snapshot is optional.
const found = import.meta.glob<SnapshotDataset[]>('../../lib/data/datasets.json', {
	eager: true,
	import: 'default'
});

export const load = () => ({ snapshot: listed(found) });
