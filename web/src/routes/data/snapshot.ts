import { data } from '#lib/strings/data.ts';

// One entry of the file `datasets-export` writes (TA §contracts/dataset-snapshot).
export interface SnapshotDataset {
	provider: string;
	dataset_id: string;
	title: string | null;
	licence: string;
	licence_url: string | null;
	credit_text: string;
	landing_url: string | null;
	cadence: string | null;
	show: 'yes' | 'conditional' | 'no' | 'to_verify';
	show_basis: string | null;
	show_decided_on: string | null;
	retrieved_at: string | null;
}

// What the table shows of an entry, and so all that a page may carry of it.
export type ShownDataset = Pick<
	SnapshotDataset,
	'provider' | 'dataset_id' | 'title' | 'licence' | 'licence_url' | 'cadence' | 'landing_url'
>;

// A row stands in the table only for a source whose terms are read (UXS-009).
export function listed(found: Record<string, SnapshotDataset[]>): ShownDataset[] {
	return Object.values(found)
		.flat()
		.filter((entry) => entry.show === 'yes')
		.map(({ provider, dataset_id, title, licence, licence_url, cadence, landing_url }) => ({
			provider,
			dataset_id,
			title,
			licence,
			licence_url,
			cadence,
			landing_url
		}));
}

// The page and its record in the search index say the same.
export const sourcesLine = (snapshot: ShownDataset[]) =>
	snapshot.length > 0 ? data.sources.line : data.sources.bareLine;
