<script lang="ts">
	import { oceanToday, type GlobalFigureKey, type Today } from '#lib/api.ts';
	import { ask, type Asked } from '#lib/components/ui/ask.ts';
	import LiveFigure from '#lib/components/ui/LiveFigure.svelte';
	import { live, pulse as words } from '#lib/strings/index.ts';

	const ORDER: GlobalFigureKey[] = ['sst_anomaly', 'sst'];

	let { initial = { phase: 'before' } }: { initial?: Asked<Today> } = $props();

	let answered = $state<Asked<Today> | null>(null);
	let attempt = $state(0);
	const asked = $derived(answered ?? initial);

	$effect(() => {
		void attempt;
		return ask(oceanToday, (next) => (answered = next));
	});

	const figures = $derived.by(() => {
		if (asked.phase !== 'answered') return ORDER.map((key) => ({ key, figure: undefined }));
		const served = asked.answer.figures;
		return ORDER.flatMap((key) => {
			const figure = served.find((item) => item.key === key);
			return figure ? [{ key, figure }] : [];
		});
	});
</script>

{#if figures.length}
	<ul class="pulse-figs">
		{#each figures as { key, figure }, at (key)}
			<li class="of" data-figure={key}>
				<span class="label">{words.figures[key]}</span>
				<LiveFigure
					phase={asked.phase}
					label={words.figures[key]}
					{figure}
					evidence={asked.phase === 'answered' ? asked.answer.evidence : []}
					source={words.source}
					baseline
					band={live.band}
					onretry={at === 0 ? () => attempt++ : undefined}
				/>
			</li>
		{/each}
	</ul>
{:else}
	<p class="pulse-figs stamp">{live.notServed}</p>
{/if}

<style>
	.pulse-figs {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		align-content: center;
		gap: 26px 16px;
	}
	.of {
		min-inline-size: 0;
		align-items: flex-start;
		overflow-wrap: anywhere;
	}
	/* The room of an answered figure, held from the start so that the page does not move (RFC-015 §5). */
	@media (scripting: enabled) {
		.of {
			min-block-size: 340px;
		}
		@media (min-width: 360px) {
			.of {
				min-block-size: 270px;
			}
		}
		@media (min-width: 390px) {
			.of {
				min-block-size: 240px;
			}
		}
		@media (min-width: 600px) {
			.of {
				min-block-size: 185px;
			}
		}
	}
	@media (min-width: 900px) {
		.pulse-figs {
			grid-template-columns: minmax(0, 1fr);
			text-align: right;
		}
		.of {
			align-items: flex-end;
		}
	}
</style>
