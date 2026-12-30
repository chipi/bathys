// For the job on the real content, whose log is public: writes where each failed test stands and how
// it failed, into the file BATHYS_FAILED_TESTS names. A name, a message or a value may quote the
// content, so none is written; `scripts/silent_run.py --places` shows only lines of this shape.
import { writeFileSync } from 'node:fs';
import { relative } from 'node:path';

/** @type {Record<string, string>} */
const HOW = { AssertionError: 'assertion', TestTimeoutError: 'timeout' };

export default class {
	/**
	 * @param {ReadonlyArray<import('vitest/node').TestModule>} modules
	 * @param {ReadonlyArray<unknown>} unhandled
	 */
	onTestRunEnd(modules, unhandled) {
		const to = process.env.BATHYS_FAILED_TESTS;
		if (!to) return;
		const lines = [];
		for (const module of modules) {
			const file = `web/${relative(process.cwd(), module.moduleId)}`;
			let found = 0;
			for (const test of module.children.allTests('failed')) {
				found += 1;
				const how = HOW[test.result().errors?.[0]?.name ?? ''] ?? 'other';
				const took = Math.round(test.diagnostic()?.duration ?? 0);
				lines.push(`${file}:${test.location?.line ?? 0} ${how} ${took} ms`);
			}
			if (!found && module.state() === 'failed') lines.push(`${file}:0 other 0 ms`);
		}
		if (unhandled.length) lines.push(`web/unhandled:0 other 0 ms`);
		writeFileSync(to, lines.map((line) => `${line}\n`).join(''));
	}
}
