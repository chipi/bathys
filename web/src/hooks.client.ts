// Fault reports and the visit counter (ADR-023). Each is off, and not in the build, unless its
// setting held a value when the site was built (web/.env.example).
import type { HandleClientError } from '@sveltejs/kit/hooks';
import { onFirstSend, reporter } from '#lib/report/early.ts';
import { countVisits, reportsAllowed } from '#lib/report/visits.ts';

const caught = __BATHYS_ERRORS__
	? reporter(
			window,
			async () => {
				const { start } = await import('#lib/report/send.ts');
				return onFirstSend(() =>
					start({
						environment: __BATHYS_ENVIRONMENT__,
						release: __BATHYS_RELEASE_ID__,
						allowed: reportsAllowed
					})
				);
			},
			reportsAllowed
		)
	: undefined;

if (__BATHYS_STATS_SITE__) {
	countVisits(window, document, __BATHYS_STATS_SITE__, __BATHYS_STATS_DOMAINS__);
}

// A fault the framework catches while it loads or draws a page never reaches the window. Only what
// code threw unasked is a fault: a "not found" is not.
export const handleError: HandleClientError = ({ error, kind }) => {
	if (kind !== 'unknown') return;
	console.error(error);
	caught?.(error);
};
