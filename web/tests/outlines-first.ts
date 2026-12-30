// Run once before the tests: traces the outline of every craft of the content, so that no test
// spends its time limit on tracing.
import { modelOutline } from '#lib/server/outlines.ts';
import type { ModelFile } from '#lib/model/types.ts';
import { all } from './body';

export default function () {
	for (const model of all<ModelFile>('model')) modelOutline(model);
}
