<script lang="ts">
	import { science } from '#lib/strings/index.ts';
	import Drawing from './Drawing.svelte';

	let { alt, caption }: { alt: string; caption: string } = $props();

	const words = science.squares;
	// Of 100 parts of the extra heat of 1971 to 2020.
	const SHARES = [
		{ name: words.upper, parts: 55 },
		{ name: words.middle, parts: 27 },
		{ name: words.deep, parts: 7 },
		{ name: words.other, parts: 11 }
	];
	const squares = SHARES.flatMap(({ parts }, share) => Array<number>(parts).fill(share));
	const STEP = 24;
	const L = 60;
	const stated = words.summary(SHARES);
</script>

<Drawing name="squares" height={366} label="{alt} {stated}" {caption}>
	{#each squares as share, k (k)}
		<rect
			data-square={share}
			x={L + (k % 10) * STEP + 2}
			y={Math.floor(k / 10) * STEP + 12}
			width={STEP - 4}
			height={STEP - 4}
			class="sq-{share}"
		/>
	{/each}
	{#each SHARES as { name, parts }, n (name)}
		<rect x="31" y={270 + n * 25} width="14" height="14" class="sq-{n}" />
		<text x="54" y={282 + n * 25} class="cd-ax">{words.key(parts, name)}</text>
	{/each}
</Drawing>

<style>
	.sq-0 {
		fill: var(--accent);
	}
	.sq-1 {
		fill: var(--ink);
	}
	.sq-2 {
		fill: var(--muted);
	}
	.sq-3 {
		fill: none;
		stroke: var(--muted);
		stroke-width: 2;
	}
</style>
