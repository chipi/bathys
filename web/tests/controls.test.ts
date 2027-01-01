// No control is a pill or a disc: every one takes --radius-ctl (IA §shared-tokens). What is round is
// listed here with the reason it is.
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

const SRC = join(import.meta.dirname, '../src');

const ROUND: Record<string, string> = {
	'lib/TimelineLines.svelte | li::before': 'a dot on the line',
	'lib/components/atlas/OrgRegister.svelte | i': 'a colour dot',
	'lib/components/globe/Card.svelte | .kind i': 'a colour dot',
	'lib/components/globe/Points.svelte | .point': 'a dot on the globe',
	'lib/components/globe/Points.svelte | .point::before': 'a dot on the globe',
	'lib/components/globe/Points.svelte | .point:focus-visible': 'the ring round a dot',
	'lib/components/home/Opening.svelte | .h-globe': 'the globe',
	'lib/components/model/DiveStage.svelte | .mv-porthole img': 'a porthole',
	'lib/components/model/HowStage.svelte | .hw-rule i': 'a dot',
	'lib/components/model/PartCard.svelte | .mv-dot': 'a colour dot',
	'lib/components/model/PartsList.svelte | .mv-conf::before': 'a colour dot',
	'lib/components/model/SizeChart.svelte | .sc-number': 'a number in a disc, a key to a drawing',
	'lib/components/player/Player.svelte | .dl-play': 'the play button, a circle by design',
	'lib/components/player/Player.svelte | .dl-stop, .dl-thumb':
		'a stop on the line and the round knob of the slider',
	'lib/components/pulse/chart/Reader.svelte | .dot': 'a dot on a chart',
	'lib/components/pulse/front/Display.svelte | i': 'a colour dot',
	'lib/components/pulse/front/UnderView.svelte | .dot': 'a dot on a drawing',
	'lib/components/pulse/front/UnderView.svelte | .said:not(.none)::before': 'a dot',
	'lib/components/pulse/reefs/ReefHero.svelte | .foot .white': 'a colour dot of the key',
	'lib/components/pulse/reefs/ReefHero.svelte | .foot .ring': 'a ring of the key',
	'lib/components/pulse/reefs/ReefHero.svelte | .foot .aqua': 'a colour dot of the key',
	'lib/components/site/FilmPlayer.svelte | button.mv-play:not(.btn)':
		'the play button, a circle by design',
	'lib/components/watch/WatchPage.svelte | .way li::before': 'a dot on a line of steps',
	'lib/styles/10-base.css | .ev': 'the evidence mark, a letter in a disc',
	'lib/styles/10-base.css | .badge::before': 'a colour dot',
	'lib/styles/10-base.css | .chip::before': 'a colour dot',
	'lib/styles/10-base.css | .chain li::before': 'a dot on a chain',
	'lib/styles/20-shared-layouts.css | .play': 'the play button, a circle by design',
	'lib/styles/20-shared-layouts.css | .g-pin': 'a dot on a map',
	'lib/styles/20-shared-layouts.css | .occ': 'a dot on a map',
	'lib/styles/20-shared-layouts.css | .anom span': 'a dot on a map',
	"lib/styles/30-lumen.css | [data-f='lumen'] .h-globe::before, [data-f='lumen'] .g-wrap::before":
		'the glow round the globe',
	"lib/styles/40-shared-pages.css | [data-f='lumen'] .a-map::before, [data-f='lumen'] .anom::before, [data-f='lumen'] .v-track::before":
		'a glow behind a map',
	'lib/styles/40-shared-pages.css | .si-depth span': 'a dot on a depth line',
	'lib/styles/40-shared-pages.css | .xs-3::after, .xs-4::after': 'a speck in the water',
	'lib/styles/40-shared-pages.css | .co::before': 'a dot on a map',
	'lib/styles/40-shared-pages.css | .ld-col li::before': 'a dot on a line',
	'lib/styles/40-shared-pages.css | .ct-dots i': 'a colour dot',
	'lib/styles/40-shared-pages.css | .dl-mark i': 'a colour dot',
	'lib/styles/40-shared-pages.css | .hl-pin i': 'a dot on a map',
	'lib/styles/40-shared-pages.css | .hl-kind i': 'a colour dot',
	'lib/styles/50-shared-pages-after-tour.css | .cp-beats li::before': 'a dot on a line',
	'lib/styles/50-shared-pages-after-tour.css | .cp-n': 'a count badge',
	'lib/styles/50-shared-pages-after-tour.css | .cp-play': 'the play mark, a circle by design',
	'lib/styles/50-shared-pages-after-tour.css | .sa-mk': 'a numbered dot on a drawing',
	'lib/styles/70-feature.css | .ft-notes-map .nm-n': 'a numbered dot on a map'
};

// A corner of 99px or more, or half the box or more, makes a pill or a disc.
const isRound = (value: string) =>
	[...value.matchAll(/([\d.]+)(px|rem|em|%)/g)].some(
		([, n, unit]) => Number(n) >= { px: 99, rem: 6, em: 6, '%': 50 }[unit as 'px']
	);

/** `selector | value` of every rounded corner the style sheet declares. */
function corners(css: string): [string, string][] {
	const found: [string, string][] = [];
	const open: string[] = [];
	let word = '';
	for (const char of css.replace(/\/\*.*?\*\//gs, '')) {
		if (char === '{') {
			open.push(word.replace(/\s+/g, ' ').trim());
			word = '';
		} else if (char === ';' || char === '}') {
			const [, value] =
				/^\s*(?:border(?:-[a-z]+)*-radius|--radius[\w-]*)\s*:(.*)$/s.exec(word) ?? [];
			if (value) found.push([open.at(-1) ?? '', value.trim()]);
			if (char === '}') open.pop();
			word = '';
		} else {
			word += char;
		}
	}
	return found;
}

const files = readdirSync(SRC, { recursive: true, encoding: 'utf8' })
	.filter((name) => /\.(css|svelte)$/.test(name))
	.map((name) => join(SRC, name));

const round: string[] = [];
const inline: string[] = [];
for (const file of files) {
	const name = relative(SRC, file).replaceAll('\\', '/');
	const text = readFileSync(file, 'utf8');
	const styles = name.endsWith('.css')
		? [text]
		: [...text.matchAll(/<style[^>]*>(.*?)<\/style>/gs)].map((found) => found[1]);
	for (const [selector, value] of styles.flatMap(corners))
		if (isRound(value)) round.push(`${name} | ${selector}`);
	if (name.endsWith('.svelte')) {
		const markup = text.replace(/<style[^>]*>.*?<\/style>/gs, '');
		if (/border-radius\s*[:=]/.test(markup)) inline.push(name);
	}
}

describe('the shape of a control', () => {
	it('is found in the styles', () => {
		expect(corners('a { border-radius: 999px; } @media (x) { b { border-radius: 50% } }')).toEqual([
			['a', '999px'],
			['b', '50%']
		]);
	});

	it('is the plate: nothing is round that is not listed with its reason', () => {
		expect(round.filter((one) => !(one in ROUND))).toEqual([]);
	});

	it('lists nothing that is no longer there', () => {
		expect(Object.keys(ROUND).filter((one) => !round.includes(one))).toEqual([]);
	});

	it('is not set in the markup, where this cannot read it', () => {
		expect(inline).toEqual([]);
	});

	it('has one radius, that of a fact tile', () => {
		const base = readFileSync(join(SRC, 'lib/styles/10-base.css'), 'utf8');

		expect(base).toContain('--radius-ctl: 10px;');
		for (const file of files) expect(readFileSync(file, 'utf8')).not.toMatch(/var\(--radius-ctl,/);
	});
});
