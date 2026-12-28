<script lang="ts">
	import { science } from '#lib/strings/index.ts';
	import { arrow } from './arrow.ts';
	import Drawing from './Drawing.svelte';

	let { alt, caption }: { alt: string; caption: string } = $props();

	const words = science.walls;
	// Width inside in metres and wall in centimetres, as the table of the science article on how
	// submersibles resist gives them; the Trieste's wall is a range.
	const CRAFT = [
		{ inside: 1.9, wall: 13, most: 18, x: 92, y: 126 },
		{ inside: 1.09, wall: 6.4, most: 6.4, x: 268, y: 126 },
		{ inside: 1.5, wall: 9, most: 9, x: 92, y: 388 },
		{ inside: 2.1, wall: 7.6, most: 7.6, x: 268, y: 388 }
	];
	// Units to a metre.
	const SCALE = 60;
	const spheres = CRAFT.map((c, n) => {
		const inner = (c.inside / 2) * SCALE;
		return {
			...c,
			...words.craft[n],
			inner,
			sure: inner + (c.wall / 100) * SCALE,
			outer: inner + (c.most / 100) * SCALE
		};
	});
	const ways = Array.from({ length: 8 }, (_, k) => (k * Math.PI) / 4);
	const stated = words.summary(spheres);
</script>

<Drawing name="walls" height={514} label="{alt} {stated}" {caption}>
	{#each spheres as { x, y, inner, sure, outer, name, width, thick, wall, most } (x + ',' + y)}
		{#each name as line, k (line)}
			<text {x} y={y - 108 + k * 17 + (2 - name.length) * 8} text-anchor="middle" class="cd-l">
				{line}
			</text>
		{/each}
		<circle
			data-wall={wall}
			cx={x}
			cy={y}
			r={((inner + sure) / 2).toFixed(2)}
			stroke-width={(sure - inner).toFixed(2)}
			class="wl-wall"
		/>
		{#if most > wall}
			<circle
				cx={x}
				cy={y}
				r={((sure + outer) / 2).toFixed(2)}
				stroke-width={(outer - sure).toFixed(2)}
				class="wl-wall"
				opacity="0.4"
			/>
			<circle cx={x} cy={y} r={outer.toFixed(2)} class="wl-edge" />
		{/if}
		{#each ways as way (way)}
			<path
				d={arrow(
					x + (outer + 16) * Math.cos(way),
					y + (outer + 16) * Math.sin(way),
					x + (outer + 3) * Math.cos(way),
					y + (outer + 3) * Math.sin(way),
					5
				)}
				class="cd-line cd-s2"
			/>
		{/each}
		<text {x} y={y + 102} text-anchor="middle" class="cd-ax">{width}</text>
		<text {x} y={y + 120} text-anchor="middle" class="cd-ax">{thick}</text>
	{/each}
</Drawing>

<style>
	.wl-wall {
		fill: none;
		stroke: var(--muted);
	}
	.wl-edge {
		fill: none;
		stroke: var(--muted);
		stroke-dasharray: 4 3;
	}
</style>
