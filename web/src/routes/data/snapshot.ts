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

// A row stands in the table only for a source whose terms are read (UXS-009).
export function listed(found: Record<string, SnapshotDataset[]>): SnapshotDataset[] {
	return Object.values(found)
		.flat()
		.filter((entry) => entry.show === 'yes');
}
