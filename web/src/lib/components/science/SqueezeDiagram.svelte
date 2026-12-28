<script lang="ts">
	import { science } from '#lib/strings/index.ts';
	import Drawing from './Drawing.svelte';

	let { alt, caption }: { alt: string; caption: string } = $props();

	const words = science.squeeze;
	// Litres left of 1,000 from the surface, as the science article on water gives them.
	const FULL = 1000;
	const EDGE = 100;
	const FLOOR = 190;
	const cubes = [
		{ x: 30, litres: 500, words: words.air },
		{ x: 202, litres: 956, words: words.water }
	].map((c) => ({ ...c, edge: EDGE * Math.cbrt(c.litres / FULL) }));
	// A cube seen a little from above and from the right, standing on its front left corner.
	const front = (x: number, e: number) => `M${x} ${FLOOR}h${e}v${-e}h${-e}z`;
	const top = (x: number, e: number) =>
		`M${x} ${FLOOR - e}l${e * 0.28} ${-e * 0.2}h${e}l${-e * 0.28} ${e * 0.2}z`;
	const side = (x: number, e: number) =>
		`M${x + e} ${FLOOR}l${e * 0.28} ${-e * 0.2}v${-e}l${-e * 0.28} ${e * 0.2}z`;
	// The outline of the whole 1,000 litres, each edge drawn once so that the dashes stay dashes.
	const outline = (x: number, e: number) =>
		`${front(x, e)}M${x} ${FLOOR - e}l${e * 0.28} ${-e * 0.2}h${e}l${-e * 0.28} ${e * 0.2}` +
		`M${x + e} ${FLOOR}l${e * 0.28} ${-e * 0.2}v${-e}`;
	const stated = words.summary(FULL, cubes[0].litres, cubes[1].litres);
</script>

<Drawing name="squeeze" height={266} label="{alt} {stated}" {caption}>
	{#each cubes as { x, litres, edge, words: cube } (litres)}
		<text x={x + 64} y="18" text-anchor="middle" class="cd-l">{cube.name}</text>
		<path data-cube={litres} d={front(x, edge)} class="sz-cube" />
		<path d={top(x, edge)} class="sz-cube" />
		<path d={side(x, edge)} class="sz-cube" />
		<path d={outline(x, EDGE)} class="sz-before" />
		<text x={x + 64} y={FLOOR + 22} text-anchor="middle" class="cd-ax">{cube.litres}</text>
		<text x={x + 64} y={FLOOR + 40} text-anchor="middle" class="cd-ax">{cube.depth}</text>
	{/each}
	<text x="180" y={FLOOR + 68} text-anchor="middle" class="cd-ax">{words.before}</text>
</Drawing>

<style>
	.sz-cube {
		fill: color-mix(in srgb, var(--accent) 35%, transparent);
		stroke: var(--accent);
	}
	.sz-before {
		fill: none;
		stroke: var(--ink);
		stroke-dasharray: 4 3;
	}
</style>
