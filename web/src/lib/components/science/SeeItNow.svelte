<script lang="ts">
	import { oceanToday, type FigureKey, type Today } from '#lib/api.ts';
	import { ask, type Asked } from '#lib/components/ui/ask.ts';
	import LiveFigure from '#lib/components/ui/LiveFigure.svelte';
	import StateMark from '#lib/components/ui/StateMark.svelte';
	import { science as words } from '#lib/strings/index.ts';
	import type { Live } from './types.ts';

	// A row is live only where its label asks for exactly what route 1 serves: a label that is
	// reworded goes back to unavailable instead of taking a figure it may no longer mean.
	const FIGURE_OF: Record<string, FigureKey> = {
		'Sea surface temperature, average of the ocean from 60°S to 60°N': 'sst',
		'Its anomaly, the same area, against 1971–2000': 'sst_anomaly',
		'Ocean area in a marine heatwave a week ago, 60°S to 60°N, against 1982–2011':
			'heatwave_area_share'
	};

	let { live, initial = { phase: 'before' } }: { live: Live; initial?: Asked<Today> } = $props();

	let answered = $state<Asked<Today> | null>(null);
	let attempt = $state(0);
	const asked = $derived(answered ?? initial);
	const wanted = $derived(live.rows.filter((row) => FIGURE_OF[row]));

	$effect(() => {
		void attempt;
		if (!wanted.length) return;
		return ask(oceanToday, (next) => (answered = next));
	});

	function served(row: string) {
		return asked.phase === 'answered'
			? asked.answer.figures.find((figure) => figure.key === FIGURE_OF[row])
			: undefined;
	}

	const loaded = $derived(
		wanted.some((row) => {
			const figure = served(row);
			return figure && figure.value !== null && figure.state !== 'unavailable';
		})
	);
</script>

<section class="sa-live">
	<h2>{live.h}</h2>
	<dl class="cp-today">
		{#each live.rows as row (row)}
			<div>
				<dt>{row}</dt>
				<dd>
					{#if FIGURE_OF[row]}
						<LiveFigure
							phase={asked.phase}
							label={row}
							figure={served(row)}
							evidence={asked.phase === 'answered' ? asked.answer.evidence : []}
							baseline
							onretry={row === wanted[0] ? () => attempt++ : undefined}
						/>
					{:else}
						<span><StateMark state="unavailable" /></span>
					{/if}
				</dd>
			</div>
		{/each}
	</dl>
	{#if !loaded}
		<p class="stamp">{words.liveMissing}</p>
	{/if}
	<ul class="sa-links">
		{#each live.links as link (link.label)}
			<li>
				{#if link.href}<a href={link.href}>{link.label} →</a>{:else}{link.label}{/if}
			</li>
		{/each}
	</ul>
	{#if live.note}<p class="stamp">{live.note}</p>{/if}
</section>
