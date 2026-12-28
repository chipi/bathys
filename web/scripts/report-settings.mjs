// The web side's settings for fault reports and the visit counter (ADR-023), from the environment or
// from web/.env, which git ignores; web/.env.example names them. Public: they end up in the pages.

import { loadEnv } from 'vite';
import { pair } from './roots.mjs';

export function reportSettings() {
	// A unit test reads no developer's settings.
	const set = process.env.VITEST ? {} : loadEnv('production', process.cwd(), 'PUBLIC_BATHYS_');
	const { commit, content } = pair();
	const value = (/** @type {string} */ name, or = '') =>
		JSON.stringify(set[`PUBLIC_BATHYS_${name}`]?.trim() || or);
	return {
		__BATHYS_ERRORS__: JSON.stringify(set.PUBLIC_BATHYS_ERRORS?.trim() === '1'),
		__BATHYS_ENVIRONMENT__: value('ENVIRONMENT', 'dev'),
		__BATHYS_RELEASE_ID__: JSON.stringify(
			`bathys@${commit?.slice(0, 7) ?? 'unknown'}+${content?.slice(0, 7) ?? 'sample'}`
		),
		__BATHYS_STATS_SITE__: value('STATS_SITE'),
		__BATHYS_STATS_DOMAINS__: value('STATS_DOMAINS')
	};
}
