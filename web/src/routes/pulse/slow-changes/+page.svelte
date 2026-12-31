<script lang="ts">
	import Onward from '#lib/components/pulse/Onward.svelte';
	import FromPulse from '#lib/components/watch/FromPulse.svelte';
	import type { Onward as Link } from '#lib/server/onward.ts';
	import { onMount } from 'svelte';
	import { SvelteMap } from 'svelte/reactivity';
	import { afterNavigate, goto } from '$app/navigation';
	import type { Snapshot } from './$types';
	import { keptPlace } from '#lib/components/pulse/keep.svelte.ts';
	import { newest } from '#lib/components/pulse/slow/loader.ts';
	import type { RangeName } from '#lib/components/pulse/chart/series.ts';
	import PageHead from '#lib/components/shell/PageHead.svelte';
	import SlowBreathe from '#lib/components/pulse/slow/SlowBreathe.svelte';
	import SlowCurrents from '#lib/components/pulse/slow/SlowCurrents.svelte';
	import SlowHero from '#lib/components/pulse/slow/SlowHero.svelte';
	import {
		acidOf,
		riseOf,
		type AcidData,
		type HeatData,
		type HeatDetail,
		type SeaData,
		type SeaDetail
	} from '#lib/components/pulse/slow/records.ts';
	import {
		addressOf,
		unpack,
		viewOf,
		type Arrays,
		type Loaded,
		type MonthData,
		type Placed,
		type Point,
		type SlicesData,
		type View
	} from '#lib/components/pulse/slow/slow.ts';
	import { month as monthName } from '#lib/components/pulse/front/front.ts';
	import { productBundle, productLayer, type EvidenceRecord } from '#lib/api.ts';
	import { shell } from '#lib/strings/index.ts';
	import { isLate } from '#lib/components/pulse/slow/words.ts';
	import { stateLine } from '#lib/strings/pulse-shared.ts';
	import { slow as words } from '#lib/strings/pulse-slow.ts';

	type Articles = Partial<Record<'heat' | 'sea' | 'acid' | 'oxygen', string>>;
	let { data }: { data?: { places: Placed[]; articles: Articles; onward?: Link[] } } = $props();

	const WORLD: Point[] = [
		[66, -29],
		[59, -144]
	];
	let slices = $state.raw<{ rev: string; data: SlicesData } | null>(null);
	let month = $state.raw<{ rev: string; data: MonthData } | null>(null);
	let heat = $state.raw<HeatData | null>(null);
	let level = $state.raw<SeaData | null>(null);
	let acid = $state.raw<AcidData | null>(null);
	let view = $state.raw<View>({
		cut: { name: 'world', line: WORLD },
		layer: 'oxygen',
		upper: false
	});
	let loaded = $state.raw<Loaded | null>(null);
	let inset = $state.raw<Arrays | null>(null);
	let relief = $state.raw<Arrays | null>(null);
	let reliefFailed = $state(false);
	let failed = $state(false);
	// Each record's citation, as its evidence gives it.
	let cited = $state.raw<Record<string, { text: string; href: string }>>({});
	const cite = (answer: { data: { id: string }; evidence: EvidenceRecord[] }) => {
		const { credit_text: text, dataset_doi: doi, source_url } = answer.evidence[0];
		const href = doi ? `https://doi.org/${doi}` : source_url;
		cited = { ...cited, [answer.data.id]: { text, href } };
	};
	let details = $state.raw<{ heat?: HeatDetail | false; sea?: SeaDetail | false }>({});
	const revisions: Record<string, string> = {};
	const run = newest();
	let range = $state<RangeName>('all');
	let open = $state<'heat' | 'sea' | 'acid' | 'oxygen' | null>(null);
	let own = $state.raw<Point[] | null>(null);
	// Back from an article: the chart that was open, the years, and the reader's own line.
	const kept = keptPlace(
		() => ({ range, open, own }),
		(was) => ({ range, open, own } = was)
	);
	export const snapshot: Snapshot = kept.snapshot;
	$effect(() => void kept.arrive(!!slices));
	let ready = false;

	const leave = typeof AbortController === 'undefined' ? null : new AbortController();
	const held = new SvelteMap<string, Promise<Arrays>>();

	// A layer is fetched once, when something first asks for it.
	function layer(name: string): Promise<Arrays> {
		const found = held.get(name);
		if (found) return found;
		const from = name === 'month' ? month! : slices!;
		const got = productLayer(from.data.id, name, from.rev, leave!.signal).then((bytes) =>
			unpack(bytes, from.data.layers[name])
		);
		got.catch(() => held.delete(name));
		held.set(name, got);
		return got;
	}

	function show(next: View) {
		if (!slices || (next.layer === 'month' && !month)) return Promise.resolve();
		// The view the page opens with is read from the cells near its line alone.
		const opening = next.cut.name === 'world' && next.layer === 'oxygen';
		const colour = opening ? 'o2-world' : next.layer;
		const under = next.cut.name === 'own' ? 'floor' : 'floor-lines';
		failed = false;
		return run(
			Promise.all([layer(colour), layer(under)]),
			([arrays, floors]) => {
				loaded = {
					layer: next.layer,
					arrays,
					floor: floors.floor,
					cut: next.cut,
					full: under === 'floor' && !opening
				};
			},
			() => (failed = true)
		);
	}

	// `keep` is false while a line is still being drawn: its address is not written yet.
	function choose(next: View, keep = true) {
		view = next;
		if (keep && next.cut.name === 'own') own = next.cut.line;
		show(next);
		if (ready && keep) {
			// The address alone: the page stays, and shows what it already holds.
			goto(`${location.pathname}${addressOf(next)}`, { shallow: true, replace: true });
		}
	}

	let load = async () => {};
	function retry() {
		failed = false;
		if (slices) show(view);
		else load().catch(() => (failed = true));
	}

	onMount(() => {
		now = Date.now();
		const signal = leave!.signal;
		load = async () => {
			const [cut, newest] = await Promise.all([
				productBundle<SlicesData>('sea-slices', signal),
				productBundle<MonthData>('sea-this-month', signal).catch(() => null)
			]);
			slices = cut;
			cite(cut);
			if (newest) cite(newest);
			month = newest;
			view = viewOf(location.search, cut.data.lines);
			if (view.layer === 'month' && !newest) view = { ...view, layer: 'oxygen' };
			ready = true;
			await show(view);
			inset = await layer('inset');
		};
		load().catch(() => {
			if (!signal.aborted) failed = true;
		});
		// Each record stands by itself: one that is not there leaves the others.
		productBundle<HeatData>('sea-heat', signal).then(
			(a) => {
				revisions['sea-heat'] = a.rev;
				cite(a);
				heat = a.data;
			},
			() => {}
		);
		productBundle<SeaData>('sea-level', signal).then(
			(a) => {
				revisions['sea-level'] = a.rev;
				cite(a);
				level = a.data;
			},
			() => {}
		);
		productBundle<AcidData>('sea-acidity', signal).then(
			(a) => {
				cite(a);
				acid = a.data;
			},
			() => {}
		);
		return () => leave!.abort();
	});

	// The finer record of a chart, asked for when a reader opens it.
	function detail(key: 'heat' | 'sea') {
		if (details[key]) return;
		const id = key === 'heat' ? 'sea-heat' : 'sea-level';
		productLayer(id, 'detail', revisions[id], leave!.signal)
			.then((bytes) => JSON.parse(new TextDecoder().decode(bytes)))
			.then(
				(found) => (details = { ...details, [key]: found }),
				() => (details = { ...details, [key]: false })
			);
	}

	// A link to another cut of this page. Read in the browser only: a prerendered page has no query.
	afterNavigate(({ type }) => {
		if (type !== 'enter' && slices) {
			view = viewOf(location.search, slices.data.lines);
			show(view);
		}
	});

	const figures = $derived.by(() => {
		const out: { value: string; label: string }[] = [];
		if (level) {
			const rise = riseOf(level);
			out.push({
				value: `+${rise.cm.toFixed(1)} cm`,
				label: words.strip.sea(rise.first, said(level.to))
			});
		}
		if (acid) {
			const a = acidOf(acid);
			out.push({ value: a.fall, label: words.strip.acid(a.since, a.until, a.first, a.last) });
		}
		out.push({ value: words.strip.oxygenValue, label: words.strip.oxygen });
		return out;
	});

	let now = $state(0);
	const reaches = $derived.by(() => {
		if (!month) return '';
		const { year, month: number, usual } = month.data;
		const name = `${monthName(number - 1, 'long')} ${year}`;
		return stateLine(
			`To ${name}`,
			`the average of that month from ${usual[0]} to ${usual[1]}`,
			now && isLate(year, number, now) ? words.late(name) : ''
		);
	});

	const said = (day: string) =>
		`${monthName(Number(day.slice(5, 7)) - 1, 'long')} ${day.slice(0, 4)}`;
	const sources = $derived.by(() => {
		const s = words.sources;
		const out: string[] = [];
		if (slices) out.push(s.atlas(slices.data.edition), s.floor);
		if (month) {
			const m = month.data;
			out.push(s.month(`${monthName(m.month - 1, 'long')} ${m.year}`, ...m.usual));
		}
		if (heat) out.push(s.heat(heat['upper-700'].at(-1)![0]));
		if (level) out.push(s.sea(said(level.to)));
		if (acid) {
			// The year and fraction of the last voyage, as its month.
			const last = acid.voyages.at(-1)![0];
			const m = Math.min(11, Math.floor((last % 1) * 12));
			out.push(s.acid(`${monthName(m, 'long')} ${Math.floor(last)}`));
		}
		if (heat) out.push(s.energy);
		out.push(s.loss, s.pace);
		return out;
	});
</script>

<PageHead title={`${words.title} · ${shell.nav.pulse} · Bathys`} description={words.line} />

<main class="pulse ps" data-reg="1">
	<SlowHero
		data={slices?.data ?? null}
		month={month?.data ?? null}
		{view}
		{loaded}
		{inset}
		places={data?.places ?? []}
		{failed}
		{own}
		onview={choose}
		onretry={retry}
	/>

	<div class={{ 'ps-wait': !slices && !failed }}>
		<ul class="ps-three">
			{#each figures as figure (figure.label)}
				<li><b>{figure.value}</b><span>{figure.label}</span></li>
			{/each}
		</ul>
		{#if reaches}<p class="ps-state">{reaches}</p>{/if}
		<SlowCurrents
			{heat}
			sea={level}
			{acid}
			{details}
			bind:range
			bind:open
			articles={data?.articles ?? {}}
			onopen={detail}
		/>
		{#if slices}
			<SlowBreathe
				data={slices.data}
				{relief}
				failed={reliefFailed}
				onnear={() =>
					layer('relief').then(
						(a) => (relief = a),
						() => (reliefFailed = true)
					)}
			/>
		{/if}
		<p class="ps-sources">{sources.join(' ')}</p>
		{#if Object.keys(cited).length}
			<div class="ps-sources">
				<p>{words.sources.cited}</p>
				<ul>
					{#each Object.entries(cited) as [id, { text, href }] (id)}
						<li>{text} <a {href} rel="external">{href}</a></li>
					{/each}
				</ul>
			</div>
		{/if}
		<FromPulse ids={['ocean-floats']} />
		<Onward links={data?.onward ?? []} />
	</div>
</main>

<style>
	main.ps {
		/* Nothing may scroll the page sideways by a pixel. */
		overflow-x: clip;
		--pf-edge: max(var(--gutter), calc((100% - 1240px) / 2 + var(--gutter)));
		max-width: none;
		padding: 0 0 60px;
		background: linear-gradient(#0a4470 0, #083a62 30%, #072f53 55%, #06233f 85%, #050f1c);
	}
	.ps-three {
		display: grid;
		grid-auto-columns: minmax(0, 1fr);
		grid-auto-flow: column;
		margin: 0;
		padding: 0 var(--pf-edge);
		list-style: none;
		border-block: 1px solid rgb(200 235 250 / 0.22);
		background: rgb(4 34 62 / 0.6);
		color: #fff;
	}
	.ps-three li {
		display: grid;
		gap: 3px;
		align-content: start;
		padding-block: 20px;
		padding-inline-start: 34px;
		border-inline-start: 1px solid rgb(170 215 235 / 0.12);
	}
	.ps-three li:first-child {
		border: 0;
		padding-inline-start: 0;
	}
	.ps-three b {
		font-size: 2rem;
		font-weight: 300;
		line-height: 1.1;
	}
	.ps-three span {
		color: #cfe3ee;
		font-size: 0.86rem;
	}
	.ps-state {
		margin: 10px 0;
		padding-inline: var(--pf-edge);
		color: #cfe3ee;
		font-family: var(--text-font);
		font-size: 0.8rem;
	}
	.ps-sources {
		max-width: 110ch;
		margin: 0;
		padding: 40px var(--pf-edge) 0;
		color: #a9c4d4;
		font-size: 0.84rem;
		line-height: 1.5;
	}
	.ps-sources p,
	.ps-sources ul {
		margin: 0;
	}
	.ps-sources a {
		color: inherit;
	}
	.ps-sources ul {
		padding-inline-start: 1.2em;
		overflow-wrap: anywhere;
	}
	@media (scripting: enabled) {
		.ps-wait {
			min-block-size: 100vh;
		}
	}
	@media (max-width: 599px) {
		.ps-three {
			grid-auto-flow: row;
		}
		.ps-three li {
			padding: 12px 0;
			border: 0;
		}
	}
</style>
