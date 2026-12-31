<script lang="ts">
	import { eventAddress } from '#lib/address.ts';
	import {
		datasetName,
		strongAreas,
		type Baseline,
		type ListedEvent,
		type OceanEvents
	} from '#lib/api.ts';
	import { ask, type Asked } from '#lib/components/ui/ask.ts';
	import { position, shortDay, years } from '#lib/components/ui/format.ts';
	import { areaName, countWords } from './front/front.ts';
	import Citation from '#lib/components/ui/Citation.svelte';
	import StateMark from '#lib/components/ui/StateMark.svelte';
	import { heatwave as words, live, pulse } from '#lib/strings/index.ts';
	import { front } from '#lib/strings/pulse-front.ts';

	// The rows shown before the rest is asked for.
	const FIRST = 12;

	let {
		id,
		// Null until the browser has read the address.
		baseline = '1982-2011',
		initial = { phase: 'before' }
	}: { id?: string; baseline?: Baseline | null; initial?: Asked<OceanEvents> } = $props();

	let answered = $state<Asked<OceanEvents> | null>(null);
	let attempt = $state(0);
	const asked = $derived.by((): Asked<OceanEvents> => {
		const held = answered ?? initial;
		// An answer against the other baseline is never shown under the chosen one.
		return held.phase === 'answered' && baseline && held.answer.baseline !== baseline
			? { phase: 'asking' }
			: held;
	});

	$effect(() => {
		void attempt;
		const against = baseline;
		if (!against) return;
		return ask(
			(leave) => strongAreas(leave, against),
			(next) => (answered = next)
		);
	});

	const shown = $derived.by(() => {
		if (asked.phase !== 'answered') return null;
		const { answer } = asked;
		if (!answer.open_on || answer.state === 'unavailable') return null;
		const records = new Map(answer.evidence.map((record) => [record.id, record]));
		// A value without its evidence record is not shown (TA §contracts/evidence-record).
		const events = answer.events.filter((event) => records.has(event.evidence_id));
		const used = events.map((event) => records.get(event.evidence_id)!);
		return {
			events,
			count: answer.truncated ? answer.count : events.length,
			state: answer.state,
			day: shortDay(answer.open_on),
			baseline: answer.baseline,
			against: live.against(years(answer.baseline)),
			records: used,
			sources: [...new Set(used.map(datasetName))],
			early: used.some((record) => record.product_state === 'preliminary')
		};
	});

	const centre = (event: ListedEvent) =>
		event.lat === null || event.lon === null ? null : position(event.lat, event.lon);

	const named = (event: ListedEvent) =>
		event.region_name ? areaName(event.region_name) : (centre(event) ?? event.id);

	const COLOURS = ['#deaa58', '#df8a4a', '#c9413f', '#8e2458'];
	// The circle's area is the sea's.
	const radius = (km2: number | null) => Math.max(3, Math.sqrt((km2 ?? 0) / 1e6) * 4.1);
	// "8 May": the year is the list's own day's.
	const dayMonth = (day: string) => shortDay(day).replace(/ \d{4}$/, '');
</script>

{#snippet rows(events: ListedEvent[])}
	<ul class="areas">
		{#each events as event (event.id)}
			<li>
				<!-- An event's page is one shell the web server answers, so the browser loads it. -->
				<a href={eventAddress(event.id, shown?.baseline)} data-sveltekit-reload>
					<svg viewBox="0 0 52 52" aria-hidden="true">
						<circle
							cx="26"
							cy="26"
							r={Math.min(25, radius(event.area_km2))}
							fill={COLOURS[(event.severity_level ?? 2) - 1]}
						/>
					</svg>
					<span class="name">
						<span class="where">{named(event)}</span>
						<small>
							{words.categories[(event.severity_level ?? 0) - 1]} ·
							{front.where.since(dayMonth(event.since))}
						</small>
						{#if event.region_name && centre(event)}
							<span class="vh">{front.where.centre(centre(event)!)}</span>
						{/if}
					</span>
					<span class="number">
						{#if event.day_count !== null}
							{event.day_count}
							<small>{front.where.days(event.day_count)}</small>
						{/if}
					</span>
					<span class="number">
						{#if event.area_km2 !== null}
							{(event.area_km2 / 1e6).toFixed(1)}
							<small>{front.where.million}</small>
						{/if}
					</span>
				</a>
			</li>
		{/each}
	</ul>
{/snippet}

<!-- The room held while the list is asked for goes once there is no list to come. -->
<div
	class={[
		'areas-block',
		{ settled: asked.phase === 'failed' || (asked.phase === 'answered' && !shown) }
	]}
>
	<h2 {id}>{front.where.title}</h2>

	{#if asked.phase === 'before'}
		<p class="ground"><StateMark state="unavailable" /> {pulse.source}</p>
	{:else if asked.phase === 'asking'}
		<p class="stamp" aria-busy="true">{live.loading}</p>
	{:else if asked.phase === 'failed'}
		<p class="ground"><StateMark state="unavailable" /> {live.failed}</p>
		<button type="button" class="retry" onclick={() => attempt++}>{live.retry}</button>
	{:else if !shown}
		<p class="ground"><StateMark state="unavailable" /> {words.unavailable}</p>
	{:else}
		<p class="stamp">
			<StateMark state={shown.state} />
			{live.asOf(shown.day)} · {shown.against}
			{#if shown.sources.length}· {shown.sources.join(' · ')}{/if}
			{#if shown.early}· {live.preliminary}{/if}
			{#if shown.state === 'late'}· {words.late}{/if}
		</p>
		{#if shown.records.length}<Citation records={shown.records} named />{/if}
		{#if !shown.events.length}
			<p>{words.none(shown.day)}</p>
		{:else}
			<p class="lead">{words.areasLine(shown.count, shown.day)} {front.where.line}</p>
			{@render rows(shown.events.slice(0, FIRST))}
			{#if shown.events.length > FIRST}
				<details>
					<summary>{front.where.other(countWords(shown.events.length - FIRST))}</summary>
					{@render rows(shown.events.slice(FIRST))}
				</details>
			{/if}
			<p class="stamp">{words.counting}</p>
			<p class="stamp">{words.unlisted}</p>
		{/if}
	{/if}
	{#if asked.phase !== 'answered'}<p class="stamp">{words.unlisted}</p>{/if}
</div>

<style>
	/* Nothing to list is said on a ground of its own, never as a machine's mark. */
	/* The mark is for who hears the page; who sees it has the sentence on its own ground. */
	.ground :global(.st) {
		position: absolute;
		inline-size: 1px;
		block-size: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
	.ground {
		margin: 0 0 8px;
		padding: 28px 20px;
		border: 1px solid rgb(170 215 235 / 0.16);
		border-radius: 14px;
		background: rgb(170 215 235 / 0.05);
	}
	/* The room of the list's first rows, held while it is asked, so that the page does not move. */
	@media (scripting: enabled) {
		.areas-block {
			min-block-size: 1180px;
		}
		.areas-block.settled {
			min-block-size: 0;
		}
		@media (min-width: 900px) {
			.areas-block {
				min-block-size: 720px;
			}
			.areas-block.settled {
				min-block-size: 0;
			}
		}
	}
	h2 {
		margin: 0 0 8px;
		font-size: 2rem;
		font-weight: 300;
	}
	.lead {
		color: var(--muted);
	}
	.areas {
		column-gap: 56px;
		list-style: none;
		margin: 0;
		padding: 0;
	}
	@media (min-width: 900px) {
		/* Read down the first column, then the second. */
		.areas {
			columns: 2;
		}
	}
	li {
		container-type: inline-size;
		break-inside: avoid;
		border-top: 1px solid var(--rule);
	}
	li a {
		display: grid;
		grid-template-columns: 52px minmax(0, 1fr) 4ch 6.5em;
		align-items: center;
		gap: 12px;
		min-block-size: 44px;
		padding-block: 9px;
		color: var(--ink);
		text-decoration: none;
		overflow-wrap: anywhere;
	}
	/* With large text on a narrow screen the figures go under the name, which keeps its width. */
	@container (max-width: 17em) {
		li a {
			grid-template-columns: 52px minmax(0, 1fr);
		}
		.number {
			grid-column: 2;
			text-align: start;
		}
	}
	li a:hover .where {
		text-decoration: underline;
	}
	svg {
		inline-size: 52px;
		block-size: 52px;
	}
	.name,
	.number {
		display: grid;
		gap: 2px;
	}
	.where {
		font: 1.05rem var(--text-font);
	}
	small {
		color: var(--muted);
		font-size: 0.8rem;
	}
	.number {
		text-align: right;
		font-size: 1.2rem;
		font-weight: 300;
		line-height: 1.15;
	}
	summary {
		display: flex;
		align-items: center;
		min-block-size: 44px;
		color: var(--link);
		cursor: pointer;
	}
	.retry {
		min-block-size: 44px;
		padding: 0 14px;
		font: 0.9rem var(--text-font);
		color: var(--ink);
		background: none;
		border: 1px solid var(--rule);
		border-radius: var(--radius-ctl, 10px);
		cursor: pointer;
	}
</style>
