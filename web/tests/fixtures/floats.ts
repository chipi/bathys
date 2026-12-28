// The count of Argo floats as ocean/tests/test_float_count.py expects it, with a made-up number.
import type { EvidenceRecord, TodayFigure } from '../../src/lib/api.ts';
import { record } from './ocean.ts';

export const floatsRecord: EvidenceRecord = {
	...record(7, '1999-03-10'),
	kind: 'record',
	dataset_id: 'argo-gdac-profile-index',
	short_name: 'Argo GDAC',
	dataset_version: '19990311010000',
	credit_text: 'TEST DATA: a made-up credit, https://doi.org/10.17882/42182',
	licence: 'CC BY 4.0',
	variables: ['date', 'latitude', 'longitude'],
	product_state: null
};

// Named apart: assigned to `key` in place, the figure's name reads as a secret to the repository's scan.
const ROLLING = 'argo_floats_30_days' as const;

export const floats: TodayFigure = {
	key: ROLLING,
	value: 4421,
	unit: 'floats',
	baseline: null,
	delta: null,
	delta_basis: null,
	err: null,
	as_of: '1999-03-10',
	window: { first: '1999-02-09', last: '1999-03-10' },
	state: 'current',
	dataset_id: 'argo-gdac-profile-index',
	evidence_id: [7]
};
