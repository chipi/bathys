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
	import { position, shortDay, squareKm, years } from '#lib/components/ui/format.ts';
	import Citation from '#lib/components/ui/Citation.svelte';
	import StateMark from '#lib/components/ui/StateMark.svelte';
	import { heatwave as words, live, pulse } from '#lib/strings/index.ts';

	// The rows shown before the rest is asked for.
	const FIRST = 10;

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
		event.region_name
			? event.region_name[0].toUpperCase() + event.region_name.slice(1)
			: (centre(event) ?? event.id);

	function facts(event: ListedEvent): string {
		return [
			event.region_name ? centre(event) : null,
			words.since(shortDay(event.since)),
			event.day_count === null ? null : words.days(event.day_count),
			event.area_km2 === null ? null : words.peakArea(squareKm(event.area_km2)),
			words.categories[(event.severity_level ?? 0) - 1]
		]
			.filter(Boolean)
			.join(' · ');
	}
</script>

{#snippet rows(events: ListedEvent[])}
	<ul class="areas">
		{#each events as event (event.id)}
			<li>
				<!-- An event's page is one shell the web server answers, so the browser loads it. -->
				<a href={eventAddress(event.id, shown?.baseline)} data-sveltekit-reload>
					<span class="where">{named(event)}</span>
					<span class="stamp">{facts(event)}</span>
				</a>
			</li>
		{/each}
	</ul>
{/snippet}

<div class="areas-block">
	<div class="sec-head"><h2 {id}>{words.areas}</h2></div>
	<p class="stamp">{words.unlisted}</p>

	{#if asked.phase === 'before'}
		<p class="stamp"><StateMark state="unavailable" /> {pulse.source}</p>
	{:else if asked.phase === 'asking'}
		<p class="stamp" aria-busy="true">{live.loading}</p>
	{:else if asked.phase === 'failed'}
		<p class="stamp"><StateMark state="unavailable" /> {live.failed}</p>
		<button type="button" class="retry" onclick={() => attempt++}>{live.retry}</button>
	{:else if !shown}
		<p class="stamp"><StateMark state="unavailable" /> {words.unavailable}</p>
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
			<p>{words.areasLine(shown.count, shown.day)}</p>
			{@render rows(shown.events.slice(0, FIRST))}
			{#if shown.events.length > FIRST}
				<details>
					<summary>{words.rest(shown.events.length - FIRST)}</summary>
					{@render rows(shown.events.slice(FIRST))}
				</details>
			{/if}
			<p class="stamp">{words.counting}</p>
		{/if}
	{/if}
</div>

<style>
	/* The room of the list's first rows, held while it is asked, so that the page does not move. */
	@media (scripting: enabled) {
		.areas-block {
			min-block-size: 1310px;
		}
		@media (min-width: 600px) {
			.areas-block {
				min-block-size: 940px;
			}
		}
	}
	.areas {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	li {
		border-top: 1px solid var(--rule);
	}
	li a {
		display: grid;
		gap: 2px;
		min-block-size: 44px;
		padding-block: 10px;
		overflow-wrap: anywhere;
	}
	.where {
		font: 0.95rem var(--text-font);
	}
	summary {
		display: flex;
		align-items: center;
		min-block-size: 44px;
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
