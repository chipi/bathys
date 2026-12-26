<script lang="ts">
	import { placeToday, type PlaceToday } from '#lib/api.ts';
	import { ask, type Asked } from '#lib/components/ui/ask.ts';
	import { degrees, shortDay, years } from '#lib/components/ui/format.ts';
	import StateMark from '#lib/components/ui/StateMark.svelte';
	import { here as words, live } from '#lib/strings/index.ts';

	let { placeId, initial = { phase: 'before' } }: { placeId: string; initial?: Asked<PlaceToday> } =
		$props();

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
		<h3 {id}>{words.title}</h3>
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
				{#each shown.rows as [label, value] (label)}
					<div>
						<dt>{label}</dt>
						<dd>
							{value}
							<span class="stamp">
								<StateMark state={shown.state} />
								{live.asOf(shown.day)} · {shown.record.dataset_id} · {shown.record.credit_text}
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
			<p class="stamp cp-ref">
				<a href={shown.record.source_url} target="_blank" rel="noopener noreferrer external">
					{live.provider}: {shown.record.file_name}
				</a>
				· {live.licence(shown.record.licence)}
			</p>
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
	</section>
{/if}

<style>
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
