// Stops a release build that could not be named: from the sample, or from a content clone with work
// that is not committed or not pushed (RFC-019). --pair prints the two commits instead.
//
//   node web/scripts/release-guard.mjs [--pair]

import { pair, releaseRefusal } from './roots.mjs';

if (process.argv.includes('--pair')) {
	const { commit, content } = pair();
	console.log(`code ${commit?.slice(0, 7)}, content ${content?.slice(0, 7) ?? 'the sample'}`);
} else {
	const why = releaseRefusal();
	if (why) {
		console.error(`release: refused. ${why[0].toUpperCase()}${why.slice(1)}.`);
		process.exit(1);
	}
}
