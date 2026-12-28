// What Privacy says where a build counts visits or collects faults (ADR-023). A module of its own, so
// that no other page carries these words.
import { privacy } from './about.ts';

/** What a build sends, by its settings. With neither, the page is `privacy` above. */
export interface Collected {
	errors: boolean;
	stats: boolean;
}

export const visitChoice = {
	counted: 'Visits from this browser are counted.',
	notCounted: 'Visits from this browser are not counted.',
	cannot: 'This browser lets the page keep nothing, so the choice cannot be saved here.',
	stop: 'Do not count my visits or send fault reports',
	resume: 'Count my visits and send fault reports again'
} as const;

const visits = {
	id: 'visits',
	name: 'Visits',
	paragraphs: [
		'For each page you open, the counter is told the page’s address without anything after a “?” or “#”, its title, the site you came from, your screen size and your browser’s language. As with any request, it also learns what your browser says about itself and the internet address it comes from.',
		'From these it notes the browser, the system, the kind of device and an approximate place, and tells one visit from another. It does not store your internet address.',
		'If your browser asks not to be tracked, your visits are not counted. You can also leave them out with the button below: it keeps one entry, “umami.disabled”, in this browser’s local storage, and the counter reads it and stays silent. Pressing it again removes the entry.'
	]
};

const faults = {
	id: 'faults',
	name: 'When something breaks',
	paragraphs: [
		'When something on a page breaks, your browser sends a report: the kind of fault and its message, the files and lines of code it went through, the address of the page without anything after a “?” or “#”, what your browser says about itself, the time, and which version of Bathys you were reading.',
		'The report holds no name and no identifier for you, and no record of what you typed or clicked. It is sent without cookies, nothing about it is kept on your device, and your internet address is not passed on to the collector.'
	]
};

// Said only where both are collected: the button stands under Visits.
const oneChoice = {
	visits: 'The same entry stops the report sent when something breaks.',
	faults:
		'The button under “Visits” stops these reports too: while the entry it keeps is there, your browser sends none. A browser that asks not to be tracked does not stop these reports by asking.'
};

export function privacyFor({ errors, stats }: Collected) {
	if (!errors && !stats) return privacy;
	const [none, browser, ...rest] = privacy.sections;
	const sends = [
		stats ? 'Bathys counts visits to its pages' : 'The pages do not measure your visit',
		errors
			? 'your browser tells it when something on a page breaks'
			: 'your browser sends Bathys no report when something breaks'
	].join(stats === errors ? ', and ' : ', but ');
	return {
		...privacy,
		later: errors && stats ? null : errors ? LATER.visits : LATER.faults,
		sections: [
			{
				...none,
				paragraphs: [
					none.paragraphs[0],
					`${sends}. What is sent goes to Bathys’s own address, and from there to a collector that Bathys runs on its own machines.`
				]
			},
			...(stats ? [errors ? withParagraph(visits, oneChoice.visits) : visits] : []),
			...(errors ? [stats ? withParagraph(faults, oneChoice.faults) : faults] : []),
			stats
				? {
						...browser,
						paragraphs: [
							browser.paragraphs[0],
							'Apart from that and your browser’s ordinary history and cache, Bathys has your browser store nothing: no cookies and no local storage. The one exception is made by you: if you ask not to be counted, one entry records that.'
						]
					}
				: browser,
			...rest
		],
		dated: 'As of 28 December 2026.'
	};
}

function withParagraph(section: typeof visits, paragraph: string) {
	return { ...section, paragraphs: [...section.paragraphs, paragraph] };
}

const LATER = {
	visits: 'This page changes before Bathys starts to count visits.',
	faults: 'This page changes before Bathys starts to collect faults from your browser.'
};
