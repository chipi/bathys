<!-- The page of one question (UXS-022): the answer, the chart, the way on, how it is made, what it
cannot tell, how to quote it, and its method. The words stand without a request; every number is
asked in the browser. -->
<script lang="ts">
	import { page } from '$app/state';
	import { SITE } from '#lib/head.ts';
	import { ask, type Asked } from '#lib/components/ui/ask.ts';
	import type { Baseline } from '#lib/api.ts';
	import { watch as words, watched } from '#lib/strings/watch.ts';
	import { askAnswer, askGrid, notHeld, type Drawn } from '#lib/watch/ask.ts';
	import { longDay } from '#lib/components/pulse/front/front.ts';
	import type { Range } from '#lib/watch/chart.ts';
	import { headline, sentences, stateSaid } from '#lib/watch/sentences.ts';
	import type { Answer, WatchId } from '#lib/watch/types.ts';
	import {
		anomalyView,
		besideView,
		countView,
		heatwaveView,
		reefView,
		temperatureView,
		yearsView,
		type Measure,
		type ReefFrom,
		type View
	} from '#lib/watch/views.ts';
	import SmallMap from './SmallMap.svelte';
	import Tabs from './Tabs.svelte';
	import WatchChart from './WatchChart.svelte';

	type Phase = Asked<Answer> | { phase: 'empty' };

	let {
		id,
		figures = [],
		articles = [],
		initial = { phase: 'before' }
	}: { id: WatchId; figures?: string[]; articles?: string[]; initial?: Phase } = $props();

	const of = $derived(watched[id]);
	const FIGURE = '/science/figures/';
	// A science article is three parts deep; `/science` itself is always there.
	const ARTICLE = /^\/science\/[^/]+\/[^/]+$/;
	const built = (href: string) =>
		href.startsWith(FIGURE)
			? figures.includes(href.slice(FIGURE.length))
			: !ARTICLE.test(href) || articles.includes(href);
	const ways = $derived(of.where.filter((one) => built(one.href)));

	let answered = $state<Phase | null>(null);
	let attempt = $state(0);
	let drawn = $state.raw<Drawn | null>(null);
	const asked = $derived(answered ?? initial);
	const answer = $derived(asked.phase === 'answered' ? asked.answer : null);
	const today = $derived(answer?.today);
	const said = $derived(today && headline(today));

	$effect(() => {
		void attempt;
		const asking = id;
		drawn = null;
		return ask(
			async (leave) => {
				try {
					const found = await askAnswer(asking, leave);
					// The map is drawn only where it is of the value's own day.
					const { map, today } = found;
					if (map && map.day === today.day) {
						askGrid(today, leave).then(
							(grid) => (drawn = { info: map, grid }),
							() => {}
						);
					}
					return found;
				} catch (error) {
					if (notHeld(error)) return null;
					throw error;
				}
			},
			(next) =>
				(answered =
					next.phase !== 'answered'
						? next
						: next.answer
							? { phase: 'answered', answer: next.answer }
							: { phase: 'empty' })
		);
	});

	// What the reader has chosen.
	let range = $state<Range | 'years'>('all');
	let measure = $state<Measure>('value');
	let baseline = $state<Baseline>('1982-2011');
	let from = $state<ReefFrom>('recent');
	let reef = $state('');
	let water = $state('');
	let beside = $state(false);
	// The water read on the El Niño and seas pages: the one the headline is of, until another is chosen.
	const sea = $derived(
		water ||
			(id === 'seas'
				? (answer?.today.facts.find((one) => one.subject === answer.today.subject)?.key ?? 'carib')
				: 'peru')
	);

	const view = $derived.by((): View | null => {
		if (!answer?.history.series.length) return null;
		const { history } = answer;
		if (id === 'places-today' || id === 'ocean-floats') {
			return countView(
				history,
				id === 'places-today' ? 'in-heatwave' : 'floats',
				range === 'years' ? 'all' : range,
				of.cited,
				`bathys-${id}.png`
			);
		}
		if (id === 'reef-heat') return reefView(history, answer.today, from, reef);
		if (id === 'marine-heatwaves') {
			return heatwaveView(history, range === 'years' ? 'all' : range, baseline, answer.today);
		}
		if (id === 'el-nino') {
			if (beside && sea === 'peru') return besideView(history);
			return anomalyView(
				history,
				sea,
				range === 'years' ? 'all' : range,
				`${of.cited}: ${words.places[sea as 'peru' | 'nino34']}`,
				'bathys-el-nino.png'
			);
		}
		if (id === 'seas') {
			const name = words.seaNames[sea as keyof typeof words.seaNames];
			return range === 'years'
				? yearsView(history, measure, sea, name)
				: anomalyView(history, sea, range, `${of.cited}: ${name}`, `bathys-sea-${sea}.png`);
		}
		return range === 'years'
			? yearsView(history, measure)
			: temperatureView(history, range, measure);
	});
	const comparable = $derived(!!answer?.history.series.some((one) => one.choice === 'compare'));
	const reefs = $derived(
		answer?.history.series
			.filter((one) => one.choice === 'reef')
			.sort((a, b) => a.name.localeCompare(b.name)) ?? []
	);

	const failed = $derived(asked.phase === 'failed');
	const waiting = $derived(
		failed
			? words.states.failed
			: asked.phase === 'empty'
				? words.states.empty
				: words.states.loading
	);

	const citation = $derived(
		answer?.citation.text
			.replace('{address}', `${SITE || page.url.origin}${page.url.pathname}`)
			.replace('{read}', longDay(new Date().toISOString().slice(0, 10))) ?? ''
	);
	let copied = $state(false);
	async function copy() {
		await navigator.clipboard?.writeText(citation);
		copied = true;
	}
	let chart = $state<WatchChart>();

	const ranges = $derived(
		(
			['all', '365', '90', ...(id === 'ocean-temperature' || id === 'seas' ? ['years'] : [])] as (
				Range | 'years'
			)[]
		).map((value) => ({ value, label: words.ranges[value] }))
	);
	// Only the pages whose product is a map have one, with the way to the large one.
	const LARGE: Partial<Record<WatchId, { href: string; label: string }>> = {
		'marine-heatwaves': { href: '/pulse', label: words.map.large(words.map.pulse) },
		'reef-heat': { href: '/pulse/reefs', label: words.map.large(words.map.pulse) },
		'places-today': { href: '/globe', label: words.map.onGlobe },
		'ocean-floats': { href: '/pulse/slow-changes', label: words.map.large(words.map.pulse) }
	};
	const large = $derived(LARGE[id]);
	const mapped = $derived(!!large);
</script>

<main class="watch" data-reg="3">
	<p class="back"><a href="/data/watch">{words.name}</a></p>
	<h1>{of.name}</h1>
	<p class="question">{of.question}</p>

	<div class={['top', { mapped }]}>
		<div class="answer" aria-live="polite">
			{#if today && said}
				<p class="value"><b>{said.value}</b> <span>{said.unit}</span></p>
				<p class="lead">{sentences(today).join(' ')}</p>
				<p class="state">{stateSaid(today)}</p>
			{:else if asked.phase !== 'before'}
				<p class="lead" aria-busy={asked.phase === 'asking'}>
					{waiting}
					{#if failed}<button type="button" class="act" onclick={() => attempt++}
							>{words.states.retry}</button
						>{/if}
				</p>
			{/if}
		</div>
		{#if mapped}
			<div class="small">
				{#if drawn}
					<SmallMap {id} info={drawn.info} grid={drawn.grid} />
				{:else}
					<div class="ground map"></div>
				{/if}
				<a class="act" href={large?.href}>{large?.label}</a>
			</div>
		{/if}
	</div>

	<section class="time" aria-labelledby="time-h">
		<h2 id="time-h">{words.sections.time}</h2>
		<p class="hint">{words.read}</p>
		<div class="choose">
			{#if id === 'reef-heat'}
				<Tabs
					name={words.ranges.name}
					tabs={[
						{ value: 'recent', label: words.ranges.all },
						{ value: 'all', label: words.ranges.from1986 }
					]}
					chosen={from}
					onchoose={(value) => (from = value)}
				/>
				{#if reefs.length}
					<label
						>{words.which}
						<select bind:value={reef}>
							<option value="">{words.allReefs(reefs.length)}</option>
							{#each reefs as one (one.key)}
								<option value={one.key}>{one.name}</option>
							{/each}
						</select></label
					>
				{/if}
			{:else if id === 'el-nino'}
				<Tabs
					name={words.ranges.name}
					tabs={[
						...ranges,
						...(comparable && sea === 'peru'
							? [{ value: 'beside' as const, label: words.beside }]
							: [])
					]}
					chosen={beside && sea === 'peru' ? 'beside' : range}
					onchoose={(value) => {
						beside = value === 'beside';
						if (value !== 'beside') range = value;
					}}
				/>
				<Tabs
					name={words.places.name}
					tabs={[
						{ value: 'peru', label: words.places.peru },
						{ value: 'nino34', label: words.places.nino34 }
					]}
					chosen={sea}
					onchoose={(value) => (water = value)}
				/>
			{:else if id === 'seas'}
				<Tabs name={words.ranges.name} tabs={ranges} chosen={range} onchoose={(v) => (range = v)} />
				<Tabs
					name={words.places.name}
					tabs={Object.entries(words.seaNames).map(([value, label]) => ({ value, label }))}
					chosen={sea}
					onchoose={(value) => (water = value)}
				/>
			{:else}
				<Tabs name={words.ranges.name} tabs={ranges} chosen={range} onchoose={(v) => (range = v)} />
				{#if id === 'ocean-temperature'}
					<Tabs
						name={words.measures.name}
						tabs={[
							{ value: 'value', label: words.measures.value },
							{ value: 'above', label: words.measures.above }
						]}
						chosen={measure}
						onchoose={(value) => (measure = value)}
					/>
				{:else if id === 'marine-heatwaves'}
					<Tabs
						name={words.baselines.name}
						tabs={[
							{ value: '1982-2011', label: words.baselines['1982-2011'] },
							{ value: '1991-2020', label: words.baselines['1991-2020'] }
						]}
						chosen={baseline}
						onchoose={(value) => (baseline = value)}
					/>
				{/if}
			{/if}
		</div>
		{#if view && answer}
			<WatchChart
				bind:this={chart}
				{view}
				label={`${of.name}, ${of.question}`}
				credit={answer.citation.credit_line}
			/>
		{:else}
			<div class="ground chart">
				{#if asked.phase !== 'before'}
					<p>
						{waiting}
						{#if failed}<button type="button" class="act" onclick={() => attempt++}
								>{words.states.retry}</button
							>{/if}
					</p>
				{/if}
			</div>
		{/if}
	</section>

	<section class="split" aria-labelledby="limits-h">
		<h2 id="limits-h">{words.sections.limits}</h2>
		<ul>
			{#each of.limits as one (one.head)}
				<li>
					<h3>{one.head}</h3>
					<p>
						{one.line}
						{#if one.href}<a href={one.href} rel="noopener external">{one.linked}</a>{/if}
					</p>
				</li>
			{/each}
		</ul>
	</section>

	<section class="split" aria-labelledby="where-h">
		<h2 id="where-h">{words.sections.where}</h2>
		<ul>
			{#each ways as one (one.label)}
				<li><a href={one.href}>{one.label}</a><span>{one.line}</span></li>
			{/each}
		</ul>
	</section>

	<section aria-labelledby="made-h">
		<h2 id="made-h">{words.sections.made}</h2>
		<ol class="way">
			{#each of.steps as step (step.head)}
				<li>
					<h3>{step.head}</h3>
					<p>{step.line}</p>
				</li>
			{/each}
		</ol>
	</section>

	<section class="split" aria-labelledby="use-h">
		<h2 id="use-h">{words.sections.use}</h2>
		<ul>
			<li>
				<h3>{words.use.cite}</h3>
				<p class="cite">{citation || words.use.waiting}</p>
				<button type="button" class="act" disabled={!citation} onclick={copy}
					>{copied ? words.use.copied : words.use.copy}</button
				>
			</li>
			<li>
				<h3>{words.use.save}</h3>
				<p>{words.use.saveLine}</p>
				<button type="button" class="act" disabled={!view} onclick={() => chart?.keep()}
					>{words.use.savePicture}</button
				>
			</li>
			<li>
				<h3>{words.use.link}</h3>
				<p>{words.use.linkLine}</p>
			</li>
			<li>
				<h3>{words.use.numbers}</h3>
				<p>{words.use.numbersLine}</p>
				{#if answer}
					<a class="act" href={answer.citation.provider_url} rel="noopener external"
						>{of.provider}</a
					>
				{/if}
			</li>
		</ul>
	</section>

	<section class="split" aria-labelledby="history-h">
		<h2 id="history-h">{words.sections.history}</h2>
		<ul>
			<li>
				<h3>{words.method}</h3>
				<p>{of.method.line}</p>
			</li>
			<li>
				<p>{of.method.history}</p>
				{#if answer}
					{#each answer.method.changes as one (one.to_version)}
						<p>{words.change(longDay(one.date), one.what)}</p>
					{:else}
						<p>{words.noChange}</p>
					{/each}
				{/if}
			</li>
			{#if answer}
				<li>
					{#each answer.method.sources as source (source.url)}
						<a class="act source" href={source.url} rel="noopener external">{source.name}</a>
					{/each}
				</li>
			{/if}
			{#if answer}<li><p class="version">{words.version(answer.method.version)}</p></li>{/if}
		</ul>
	</section>
</main>

<style>
	.version {
		color: var(--muted);
		font-size: 0.86rem;
	}
	main.watch {
		--edge: max(var(--gutter), calc((100% - 1160px) / 2));
		max-width: none;
		padding: 12px var(--edge) 48px;
	}
	p {
		margin: 0;
	}
	h1 {
		font-size: clamp(1.9rem, 3vw, 2.4rem);
	}
	h2 {
		font-size: 1.45rem;
	}
	h3 {
		font-size: 1rem;
		font-weight: 400;
		letter-spacing: 0;
	}
	.back a,
	.act,
	li > a {
		display: inline-flex;
		align-items: center;
		min-block-size: 44px;
	}
	.question {
		margin-block: 6px 16px;
		color: var(--muted);
		font-size: 1.1rem;
	}
	.top {
		display: grid;
		grid-template-columns: minmax(0, 46em);
		gap: 48px;
		padding-block-end: 28px;
	}
	.top.mapped {
		grid-template-columns: minmax(0, 1fr) 380px;
	}
	.value b {
		font-size: clamp(2.6rem, 4vw, 3.4rem);
		font-weight: 300;
		line-height: 1.1;
	}
	.value span,
	.state,
	.hint {
		color: var(--muted);
		font-size: 0.86rem;
	}
	.lead {
		max-inline-size: 36em;
		margin-block: 8px;
		font-size: 1.08rem;
	}
	.state {
		max-inline-size: 52em;
	}
	@media (scripting: enabled) {
		.answer {
			min-block-size: 12em;
		}
	}
	section {
		padding-block: 28px;
		border-block-start: 1px solid var(--rule);
	}
	.choose {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		column-gap: 40px;
	}
	select {
		max-inline-size: 100%;
		min-block-size: 44px;
		border: 0;
		border-block-end: 2px solid var(--accent);
		border-radius: 0;
		background: #030913;
		color: var(--ink);
		font: inherit;
	}
	label {
		color: var(--muted);
	}
	.ground {
		background: rgb(230 244 247 / 0.03);
		color: var(--muted);
	}
	.ground.chart {
		min-block-size: 500px;
		margin-block-start: 8px;
		padding: 16px;
	}
	.ground.map {
		aspect-ratio: 12 / 5;
	}
	ul,
	ol {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.split {
		display: grid;
		grid-template-columns: 320px minmax(0, 1fr);
		gap: 48px;
		align-items: start;
	}
	.split li {
		padding-block: 12px;
		border-block-start: 1px solid var(--rule);
	}
	.split li:first-child {
		border: 0;
		padding-block-start: 0;
	}
	.split li > p,
	.split li > span {
		display: block;
		max-inline-size: 44em;
		color: var(--muted);
	}
	.way {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		margin-block-start: 20px;
	}
	.way li {
		position: relative;
		padding: 20px 26px 0 0;
		border-block-start: 1px solid #4a6170;
	}
	.way li::before {
		content: '';
		position: absolute;
		inset-inline-start: 0;
		inset-block-start: -4px;
		inline-size: 7px;
		block-size: 7px;
		border-radius: 50%;
		background: var(--accent);
	}
	.way p {
		margin-block-start: 6px;
		color: var(--muted);
		font-size: 0.9rem;
	}
	.cite {
		margin-block-start: 6px;
		padding-inline-start: 16px;
		border-inline-start: 1px solid var(--accent);
		font-family: var(--mono-font);
		font-size: 0.8rem;
		overflow-wrap: anywhere;
	}
	button.act {
		padding: 0;
		border: 0;
		background: none;
		color: var(--link);
		font: inherit;
		text-decoration: underline;
		cursor: pointer;
	}
	button.act:disabled {
		color: var(--muted);
		text-decoration: none;
		cursor: default;
	}
	.source {
		display: flex;
	}
	@media (max-width: 899px) {
		.top.mapped,
		.split {
			grid-template-columns: minmax(0, 1fr);
			gap: 16px;
		}
		.way {
			grid-template-columns: minmax(0, 1fr);
		}
		.way li {
			padding: 0 0 18px 20px;
			border-block-start: 0;
			border-inline-start: 1px solid #4a6170;
		}
		.way li::before {
			inset-inline-start: -4px;
			inset-block-start: 8px;
		}
		.way li:last-child {
			padding-block-end: 0;
		}
	}
</style>
