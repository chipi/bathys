<script lang="ts">
	import { oceanToday, type FigureKey, type Today } from '#lib/api.ts';
	import { ask, type Asked } from '#lib/components/ui/ask.ts';
	import LiveFigure from '#lib/components/ui/LiveFigure.svelte';
	import StateMark from '#lib/components/ui/StateMark.svelte';
	import Todo from '#lib/components/ui/Todo.svelte';
	import { science as words } from '#lib/strings/index.ts';
	import { watch as watchWords, watched } from '#lib/strings/watch.ts';
	import measured from './measured.json' with { type: 'json' };
	import type { Live } from './types.ts';

	// A row is live only where its label asks for exactly what route 1 serves: a label that is
	// reworded goes back to unavailable instead of taking a figure it may no longer mean.
	const FIGURE_OF = measured as Record<string, FigureKey>;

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

	// The pages of What we watch that hold the figures shown here.
	const behind = $derived(
		[
			...new Set(
				wanted.map((row) =>
					FIGURE_OF[row] === 'heatwave_area_share'
						? 'marine-heatwaves'
						: FIGURE_OF[row] === 'sst' || FIGURE_OF[row] === 'sst_anomaly'
							? 'ocean-temperature'
							: null
				)
			)
		].filter((id) => id !== null)
	);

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
						<span><StateMark state="unavailable" /> <Todo note="measure" /></span>
					{/if}
				</dd>
			</div>
		{/each}
	</dl>
	<!-- A box of links alone promises no value, so none is missing. -->
	{#if live.rows.length && !loaded}
		<p class="stamp">{words.liveMissing}</p>
	{/if}
	<ul class="sa-links">
		{#each live.links as link, k (k)}
			<li>
				{#if link.href}<a href={link.href}>{link.label} →</a>{:else}{link.label}{/if}
			</li>
		{/each}
	</ul>
	{#each behind as id (id)}
		<p class="stamp"><a href="/data/watch/{id}">{watchWords.onward.one(watched[id].name)}</a></p>
	{/each}
	{#if live.note}<p class="stamp">{live.note}</p>{/if}
</section>
