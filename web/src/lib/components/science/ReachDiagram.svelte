<script lang="ts">
	import { science } from '#lib/strings/index.ts';
	import Drawing from './Drawing.svelte';

	let { alt, caption }: { alt: string; caption: string } = $props();

	const words = science.reach;
	// Hertz and metres, as the science article on how sound travels gives them.
	const HALVED = [
		[100, 3_000_000],
		[1000, 50_000],
		[10_000, 3000],
		[100_000, 100]
	] as const;
	// A logarithmic scale from 10 m: each step is ten times farther.
	const x = (metres: number) => 12 + (Math.log10(metres) - 1) * 54;
	const TICKS = [100, 1000, 10_000, 100_000, 1_000_000];
</script>

<Drawing name="reach" height={326} label="{alt} {words.summary}" {caption}>
	{#each words.title as line, n (line)}
		<text x="8" y={18 + n * 18} class="cd-l">{line}</text>
	{/each}
	<!-- The grid is broken where the names of the rows run. -->
	{#each TICKS as metres (metres)}
		{#each HALVED as [hertz], n (hertz)}
			<line
				x1={x(metres)}
				x2={x(metres)}
				y1={73 + n * 50}
				y2={n === HALVED.length - 1 ? 252 : 101 + n * 50}
				class="cd-rule cd-dash"
			/>
		{/each}
	{/each}
	{#each HALVED as [hertz, metres], n (hertz)}
		<text x="12" y={68 + n * 50} class="cd-ax">{words.row(hertz, metres)}</text>
		<rect
			data-bar="{hertz}:{metres}"
			x={x(10)}
			y={76 + n * 50}
			width={(x(metres) - x(10)).toFixed(2)}
			height="14"
			class={metres === 100 ? 're-most' : 're-bar'}
		/>
	{/each}
	<line x1={x(10)} x2="352" y1="252" y2="252" class="cd-rule" />
	{#each TICKS as metres, n (metres)}
		<text x={x(metres)} y={270 + ((n + 1) % 2) * 18} text-anchor="middle" class="cd-ax">
			{words.tick(metres)}
		</text>
	{/each}
	<text x={x(10)} y="270" text-anchor="start" class="cd-ax">{words.tick(10)}</text>
	<text x="180" y="314" text-anchor="middle" class="cd-ax">{words.scale}</text>
</Drawing>

<style>
	.re-bar {
		fill: var(--accent);
	}
	/* "Less than": an outline, not a length reached. */
	.re-most {
		fill: none;
		stroke: var(--accent);
		stroke-width: 2;
		stroke-dasharray: 5 4;
	}
</style>
