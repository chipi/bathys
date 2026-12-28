<script lang="ts">
	import { datasetName, placeToday, type PlaceToday } from '#lib/api.ts';
	import { ask, type Asked } from '#lib/components/ui/ask.ts';
	import { degrees, shortDay, years } from '#lib/components/ui/format.ts';
	import Citation from '#lib/components/ui/Citation.svelte';
	import StateMark from '#lib/components/ui/StateMark.svelte';
	import { released } from '#lib/components/ui/release.ts';
	import Todo from '#lib/components/ui/Todo.svelte';
	import { heatwave as hw, here as words, live } from '#lib/strings/index.ts';

	let {
		placeId,
		initial = { phase: 'before' },
		level = 3
	}: {
		placeId: string;
		initial?: Asked<PlaceToday>;
		// In a panel it follows the entry's own name, so it is a second-level heading there.
		level?: 2 | 3;
	} = $props();

	let answered = $state<Asked<PlaceToday> | null>(null);
	let attempt = $state(0);
	const asked = $derived(answered ?? initial);
	const id = $props.id();

	$effect(() => {
		void attempt;
		return ask(
			(leave) => placeToday(placeId, leave),
			(next) => (answered = next)
		);
	});

	const answer = $derived(asked.phase === 'answered' ? asked.answer : undefined);
	// The route leaves the whole group out where there is nothing it may ever show.
	const absent = $derived(!!answer && answer.surface_state === undefined);

	const heat = $derived.by(() => {
		const held = answer?.heatwave;
		if (!held) return null;
		// A state not worked out is ours to do; a release says it in a sentence.
		const todo = held.reason === 'not_computed' && !released();
		const nothing = held.reason === 'no_sea_cell' ? hw.noSea : todo ? '' : hw.notComputed;
		if (held.reason) return { line: nothing, state: held.state, seen: null, todo };
		const record = answer.evidence.find((item) => item.id === held.evidence_id);
		// A value without its evidence record is not shown (TA §contracts/evidence-record).
		if (!record || !held.as_of || held.in_heatwave === null) {
			return { line: words.unavailable, state: 'unavailable' as const, seen: null };
		}
		let line: string = hw.notIn;
		if (held.in_heatwave && held.since) {
			const today = hw.categories[(held.category ?? 0) - 1];
			const highest = hw.categories[(held.highest_category ?? 0) - 1];
			const strength = today ?? (highest && hw.atHighest(highest));
			line = `${hw.inOne(shortDay(held.since))}: ${hw.days(held.days ?? 0)}`;
			if (strength) line += `, ${strength}`;
		}
		return {
			line,
			state: held.state,
			seen: {
				record,
				day: shortDay(held.as_of),
				against: live.against(years(held.baseline)),
				offset: held.offset_km === null ? null : hw.offset(Math.round(held.offset_km))
			}
		};
	});

	const shown = $derived.by(() => {
		if (!answer?.surface_state || answer.surface_state === 'unavailable') return null;
		const record = answer.evidence.find((item) => item.id === answer.surface_evidence_id);
		// A value without its evidence record is not shown (TA §contracts/evidence-record).
		if (!record || !answer.as_of) return null;
		const period = years(answer.surface_climatology ?? '');
		const difference = answer.surface_anomaly ?? null;
		const rows: [string, string][] = [];
		if (answer.surface_temperature != null) {
			rows.push([words.temperature, degrees(answer.surface_temperature, 1, false)]);
		}
		if (difference !== null) {
			const size = degrees(Math.abs(difference), 1, false);
			const sentence =
				Math.abs(difference) < 0.05 ? words.level : difference > 0 ? words.above : words.below;
			rows.push([
				words.anomaly,
				sentence === words.level ? words.level(period) : sentence(size, period)
			]);
		}
		if (!rows.length) return null;
		const offset = answer.surface_offset_km ?? null;
		return {
			rows,
			record,
			state: answer.surface_state,
			day: shortDay(answer.as_of),
			offset: offset === null ? null : words.offset(Math.round(offset))
		};
	});
</script>

{#if !absent}
	<section class="here" aria-labelledby={id}>
		<svelte:element this={level === 2 ? 'h2' : 'h3'} {id}>{words.title}</svelte:element>
		{#if asked.phase === 'asking'}
			<dl class="cp-today" aria-busy="true">
				{#each [words.temperature, words.anomaly] as label (label)}
					<div class="is-loading">
						<dt>{label}</dt>
						<dd><i></i></dd>
					</div>
				{/each}
			</dl>
		{:else if shown}
			<dl class="cp-today">
				{#each shown.rows as [label, value], k (k)}
					<div>
						<dt>{label}</dt>
						<dd>
							{value}
							<span class="stamp">
								<StateMark state={shown.state} />
								{live.asOf(shown.day)} · {datasetName(shown.record)}
								{#if shown.record.product_state === 'preliminary'}
									· {live.preliminary}
								{/if}
							</span>
						</dd>
					</div>
				{/each}
			</dl>
			{#if shown.offset}<p class="stamp cp-ref">{shown.offset}</p>{/if}
			<p class="stamp cp-ref">{words.square}</p>
			<Citation records={[shown.record]} named />
		{:else}
			<p class="cp-down">
				<StateMark state="unavailable" />
				{#if asked.phase === 'before'}
					{words.source}
				{:else if answer?.surface_reason === 'inland'}
					{words.inland}
				{:else}
					{words.unavailable}
				{/if}
			</p>
			{#if asked.phase === 'failed'}
				<button type="button" class="retry" onclick={() => attempt++}>{live.retry}</button>
			{/if}
		{/if}
		{#if heat}
			<dl class="cp-today cp-heat">
				<div>
					<dt>{hw.label}</dt>
					<dd>
						{heat.line}
						{#if heat.todo}<Todo note="heatwaveState" />{/if}
						<span class="stamp">
							<StateMark state={heat.state} />
							{#if heat.seen}
								{live.asOf(heat.seen.day)} · {heat.seen.against} · {datasetName(heat.seen.record)}
								{#if heat.seen.record.product_state === 'preliminary'}
									· {live.preliminary}
								{/if}
							{/if}
						</span>
						{#if heat.seen?.offset}<span class="stamp">{heat.seen.offset}</span>{/if}
					</dd>
				</div>
			</dl>
			{#if heat.seen}<Citation records={[heat.seen.record]} named />{/if}
		{/if}
	</section>
{/if}

<style>
	.cp-heat {
		margin-block-start: 8px;
		overflow-wrap: anywhere;
	}
	.retry {
		margin-block-start: 8px;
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
