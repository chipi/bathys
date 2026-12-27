<script lang="ts">
	import { oceanToday, type Baseline, type Today } from '#lib/api.ts';
	import { ask, type Asked } from '#lib/components/ui/ask.ts';
	import LiveFigure from '#lib/components/ui/LiveFigure.svelte';
	import { live, pulse as words } from '#lib/strings/index.ts';

	// Null until the browser has read the address.
	let {
		baseline = '1982-2011',
		initial = { phase: 'before' }
	}: { baseline?: Baseline | null; initial?: Asked<Today> } = $props();

	let answered = $state<Asked<Today> | null>(null);
	let attempt = $state(0);
	const asked = $derived.by((): Asked<Today> => {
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
			(leave) => oceanToday(leave, against),
			(next) => (answered = next)
		);
	});

	const figure = $derived(
		asked.phase === 'answered'
			? asked.answer.figures.find((item) => item.key === 'heatwave_area_share')
			: undefined
	);
</script>

<div class="share-now">
	<span class="label">{words.figures.heatwave_area_share}</span>
	<LiveFigure
		phase={asked.phase}
		label={words.figures.heatwave_area_share}
		{figure}
		evidence={asked.phase === 'answered' ? asked.answer.evidence : []}
		source={words.source}
		baseline
		band={live.shareBand}
		onretry={() => attempt++}
	/>
</div>

<style>
	.share-now {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 6px;
		min-inline-size: 0;
		overflow-wrap: anywhere;
	}
	/* The room of an answered figure, held from the start (RFC-015 §5). */
	@media (scripting: enabled) {
		.share-now {
			min-block-size: 222px;
		}
	}
</style>
