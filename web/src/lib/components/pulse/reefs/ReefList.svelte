<!-- Each reef on the day, the hottest first, with the most it has known, and the sources. -->
<script lang="ts">
	import { reefs as words } from '#lib/strings/pulse-reefs.ts';
	import { countWords, shortDay } from '../front/front.ts';
	import type { EvidenceRecord } from '#lib/api.ts';
	import LineChart from '../chart/LineChart.svelte';
	import { nearest, type Point } from '../chart/series.ts';
	import { colour } from './paint.ts';
	import {
		BLEACHING,
		byHeat,
		DYING,
		record,
		restWords,
		standing,
		yearOf,
		yearSaid,
		type Reef,
		type ReefData
	} from './reefs.ts';

	let {
		data,
		evidence,
		pages,
		all = $bindable(false),
		opened = $bindable(null)
	}: {
		data: ReefData;
		evidence: EvidenceRecord | null;
		pages: string[];
		all?: boolean;
		// The reef whose years are open.
		opened?: string | null;
	} = $props();

	// The moment read in the open reef's years.
	let at = $state<number | null>(null);
	function toggle(id: string) {
		opened = opened === id ? null : id;
		at = null;
	}
	const yearsOf = (reef: Reef): Point[] => reef.years.map((w, i) => [data.first + i + 0.5, w]);
	const saidOf = (reef: Reef, t: number) => {
		const i = Math.min(reef.years.length - 1, Math.max(0, Math.floor(t) - data.first));
		return words.read.year(yearSaid(data, i), reef.years[i].toFixed(1));
	};

	const SHOWN = 12;
	const list = $derived([...data.reefs].sort(byHeat));
	const rows = $derived(
		(all ? list : list.slice(0, SHOWN)).map((reef) => ({ reef, most: record(data, reef) }))
	);
	const LEVELS = 'https://coralreefwatch.noaa.gov/product/5km/index_5km_dhw.php';
	// Coral Reef Watch's page on how its data is cited.
	const CITE = 'https://coralreefwatch.noaa.gov/satellite/docs/recommendations_crw_citation.php';
	const METHOD = 'https://coralreefwatch.noaa.gov/product/5km/methodology.php';
	const EVENTS = 'https://coralreefwatch.noaa.gov/satellite/research/coral_bleaching_report.php';
</script>

<section class="wrap" aria-labelledby="pr-list-h">
	<h2 id="pr-list-h">{words.list.title}</h2>
	<p class="lead">{words.list.lead(shortDay(data.shown), data.first)}</p>
	<ul id="pr-list">
		{#each rows as { reef, most } (reef.id)}
			<li>
				<svelte:element
					this={pages.includes(reef.id) ? 'a' : 'div'}
					class="row"
					href={pages.includes(reef.id) ? `/atlas/place/${reef.id}` : undefined}
				>
					<svg width="34" height="34" viewBox="-17 -17 34 34" aria-hidden="true">
						<circle
							r={3 + Math.sqrt(Math.min(reef.now, 26)) * 2.6}
							fill={reef.now >= BLEACHING ? colour(reef.now + 3) : '#a5f1ea'}
						/>
					</svg>
					<span><b>{reef.short}</b><small>{standing(reef)}</small></span>
					<span class="nu"><b>{reef.now.toFixed(1)}</b><small>{words.list.now}</small></span>
					<span class="nu">
						<b>{most.value.toFixed(1)}</b><small>{words.list.most(most.year)}</small>
					</span>
				</svelte:element>
				<button
					type="button"
					class="its"
					aria-expanded={opened === reef.id}
					aria-label={(opened === reef.id ? words.read.closeName : words.read.openName)(reef.short)}
					onclick={() => toggle(reef.id)}
					>{opened === reef.id ? words.read.close : words.read.open}</button
				>
				{#if opened === reef.id}
					<div class="years">
						<p>{saidOf(reef, at ?? yearOf(data) + 0.5)}</p>
						<LineChart
							points={yearsOf(reef)}
							span={[data.first, yearOf(data) + 1]}
							domain={[0, Math.max(DYING + 2, most.value * 1.1)]}
							height={130}
							label={words.read.reef(reef.short)}
							valuetext={saidOf(reef, at ?? yearOf(data) + 0.5)}
							{at}
							read={at === null ? null : nearest(yearsOf(reef), at, 0.6)}
							zero={0}
							colour="#f09878"
							ticks={[BLEACHING, DYING].map((value) => ({ value, text: String(value) }))}
							onread={(t) => (at = t)}
						/>
					</div>
				{/if}
			</li>
		{/each}
	</ul>
	{#if list.length > SHOWN}
		{#if !all}<p class="rest">{restWords(data, SHOWN)}</p>{/if}
		<button type="button" aria-expanded={all} aria-controls="pr-list" onclick={() => (all = !all)}>
			{all ? words.list.fewer : words.list.more(countWords(list.length - SHOWN))}
		</button>
	{/if}
	<p class="src">
		{words.source.heat}
		{words.source.observed}
		{words.source.most}
		{words.source.which}
	</p>
	<p class="src">
		<a href={METHOD}>{words.source.thresholds}</a> ·
		<a href={LEVELS}>{words.source.higher}</a> ·
		<a href={EVENTS}>{words.source.events}</a>
		{#if evidence}· <a href={CITE}>{evidence.credit_text}</a>{/if}
	</p>
</section>

<style>
	/* The same left edge as everything above it. */
	.wrap {
		container: pr-list / inline-size;
		margin-inline: var(--pf-edge);
		padding-block-start: 40px;
	}
	h2 {
		margin: 0 0 8px;
		font-size: 2rem;
		font-weight: 300;
	}
	.lead {
		max-inline-size: 74ch;
		margin: 0 0 22px;
		color: var(--muted);
		line-height: 1.5;
	}
	ul {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		column-gap: 56px;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	li {
		border-block-start: 1px solid rgb(170 215 235 / 0.16);
	}
	li {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		column-gap: 14px;
		align-items: center;
	}
	.its {
		min-inline-size: 44px;
		margin: 0;
		font-size: 0.8rem;
		text-decoration: underline;
		text-underline-offset: 4px;
	}
	.years {
		grid-column: 1 / -1;
		padding-block-end: 12px;
	}
	.years p {
		margin: 0 0 6px;
		font-size: 0.86rem;
	}
	.row {
		display: grid;
		grid-template-columns: 44px minmax(0, 1fr) minmax(70px, max-content) minmax(96px, max-content);
		column-gap: 14px;
		align-items: center;
		min-block-size: 44px;
		padding-block: 9px;
		color: inherit;
		text-decoration: none;
	}
	a.row:hover b,
	button:hover,
	.src a:hover {
		color: var(--accent);
	}
	a:focus-visible,
	button:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}
	.row span {
		display: grid;
	}
	b {
		font-size: 1.05rem;
		font-weight: 400;
	}
	small {
		color: var(--muted);
		font-size: 0.8rem;
	}
	.nu {
		text-align: end;
	}
	.nu b {
		font-size: 1.25rem;
		font-weight: 300;
	}
	button {
		min-block-size: 44px;
		margin-block-start: 8px;
		padding: 0;
		border: 0;
		background: none;
		color: var(--accent);
		font: inherit;
		cursor: pointer;
	}
	.rest {
		margin: 14px 0 0;
		color: var(--muted);
		font-size: 0.86rem;
	}
	.src {
		margin: 12px 0 0;
		color: #b5d2df;
		font-size: 0.8rem;
		line-height: 1.5;
	}
	/* 44px high, and a long title still wraps. */
	.src a {
		display: inline-block;
		max-inline-size: 100%;
		padding-block: 13px;
		overflow-wrap: anywhere;
		color: inherit;
	}
	@container pr-list (max-width: 52rem) {
		ul {
			grid-template-columns: minmax(0, 1fr);
		}
		.row {
			grid-template-columns: 40px minmax(0, 1fr) minmax(52px, max-content) minmax(
					76px,
					max-content
				);
		}
	}
</style>
