<script lang="ts">
	import { science } from '#lib/strings/index.ts';
	import Drawing from './Drawing.svelte';

	let { alt, caption }: { alt: string; caption: string } = $props();

	const words = science.balloon;
	// Litres held, from one litre at the surface: the room is the surface's divided by `part`.
	const DEPTHS = [
		{ depth: 0, part: 1 },
		{ depth: 10, part: 2 },
		{ depth: 30, part: 4 },
		{ depth: 40, part: 5 }
	];
	const RADIUS = 32;
	const X = 168;
	const y = (depth: number) => 52 + depth * 7;
	const balloons = DEPTHS.map((at) => ({
		...at,
		litres: words.litres(at.part),
		// A sphere's width goes as the cube root of its volume.
		r: RADIUS * Math.cbrt(1 / at.part)
	}));
	const stated = words.summary(balloons);
</script>

<Drawing name="balloon" height={366} label="{alt} {stated}" {caption}>
	<line x1="68" x2="202" y1={y(0)} y2={y(0)} class="bd-surface" />
	<line x1="76" x2="76" y1={y(0)} y2={y(40)} class="cd-rule" />
	{#each balloons as { depth, litres, r } (depth)}
		<line x1="70" x2="82" y1={y(depth)} y2={y(depth)} class="cd-rule" />
		<text x="62" y={y(depth) + 4} text-anchor="end" class="cd-ax">{depth} m</text>
		<circle data-balloon={depth} cx={X} cy={y(depth)} r={r.toFixed(2)} class="bd-balloon" />
		<text x="214" y={y(depth) + 4} class="cd-l">{litres}</text>
	{/each}
</Drawing>

<style>
	.bd-surface {
		stroke: var(--muted);
		stroke-width: 2;
	}
	.bd-balloon {
		fill: var(--accent);
	}
</style>
