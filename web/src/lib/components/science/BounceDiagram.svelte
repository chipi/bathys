<script lang="ts">
	import { science } from '#lib/strings/index.ts';
	import Drawing from './Drawing.svelte';

	let { alt, caption }: { alt: string; caption: string } = $props();

	const words = science.bounce;
	// The table of the science article on light at the surface: the sun's height in degrees, then
	// the per cent of its direct light reflected on a flat calm and in a high wind.
	const CASES = [
		[90, 2, 2],
		[30, 6, 7],
		[10, 35, 19]
	] as const;
	const L = 8;
	const FULL = 230;
	// The outlined bar is drawn a unit inside, so that its stroke ends where the filled bar does.
	const width = (percent: number) => (FULL * percent) / 35;
	const top = (group: number) => 40 + group * 78;
</script>

<Drawing name="bounce" height={272} label="{alt} {words.summary(CASES)}" {caption}>
	<rect x={L} y="8" width="14" height="12" class="bn-calm" />
	<text x={L + 20} y="19" class="cd-ax">{words.calm}</text>
	<rect x="171" y="8" width="14" height="12" class="bn-wind" />
	<text x="191" y="19" class="cd-ax">{words.wind}</text>
	{#each CASES as [height, calm, wind], n (height)}
		<text x={L} y={top(n) + 14} class="cd-l">{words.height(height)}</text>
		{#each [calm, wind] as percent, k (k)}
			<rect
				data-bar="{height}-{k}-{percent}"
				x={L + k}
				y={top(n) + 24 + k * 22 + k}
				width={(width(percent) - 2 * k).toFixed(2)}
				height={14 - 2 * k}
				class={k ? 'bn-wind' : 'bn-calm'}
			/>
			<text x={L + width(percent) + 8} y={top(n) + 36 + k * 22} class="cd-ax">
				{words.about(percent)}
			</text>
		{/each}
	{/each}
</Drawing>

<style>
	.bn-calm {
		fill: var(--accent);
	}
	.bn-wind {
		fill: none;
		stroke: var(--muted);
		stroke-width: 2;
	}
</style>
