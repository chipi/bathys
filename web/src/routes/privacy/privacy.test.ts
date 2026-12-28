import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import PrivacyPage from '#lib/components/privacy/PrivacyPage.svelte';
import VisitChoice from '#lib/components/privacy/VisitChoice.svelte';
import { privacy } from '#lib/strings/about.ts';
import { privacyFor } from '#lib/strings/privacy.ts';

const words = (errors: boolean, stats: boolean) =>
	render(PrivacyPage, { props: { on: { errors, stats }, Choice: stats ? VisitChoice : undefined } })
		.body.replace(/<!--.*?-->/g, '')
		.replace(/<[^>]+>/g, ' ')
		.replace(/\s+/g, ' ');

describe('what Privacy says, by what the build does', () => {
	it('says what it said before when nothing is switched on', () => {
		expect(privacyFor({ errors: false, stats: false })).toEqual(privacy);
		expect(words(false, false)).toContain(privacy.later);
		expect(words(false, false)).not.toContain('umami.disabled');
	});

	it('says what is sent, where, what is kept and how to opt out', () => {
		const page = words(true, true);

		expect(page).toContain('a collector that Bathys runs on its own machines');
		expect(page).toContain('what your browser says about itself');
		expect(page).toContain('“umami.disabled”');
		expect(page).not.toMatch(/do not measure your visit|This page changes before/);
		expect(page).not.toMatch(/Umami |Sentry|GlitchTip/);
	});

	it('speaks only of the one that is on', () => {
		expect(words(true, false)).toContain('before Bathys starts to count visits');
		expect(words(true, false)).not.toContain('umami.disabled');
		expect(words(false, true)).toContain('before Bathys starts to collect faults');
		expect(words(false, true)).not.toContain('When something on a page breaks, your browser sends');
	});
});

describe('what Privacy says of the choice and the fault reports', () => {
	it('says that the button stops them too, where it is offered and they are collected', () => {
		const page = words(true, true);

		expect(page).toContain('The same entry stops the report sent when something breaks');
		expect(page).toContain('your browser sends none');
		expect(page).toContain('asks not to be tracked does not stop these reports by asking');
	});

	it('says nothing of a button where there is none, or of reports where none are made', () => {
		expect(words(true, false)).not.toMatch(/your browser sends none|The same entry stops/);
		expect(words(false, true)).not.toMatch(/The same entry stops|these reports/);
	});
});
