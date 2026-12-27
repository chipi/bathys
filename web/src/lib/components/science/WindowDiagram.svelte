<script lang="ts">
	import { science } from '#lib/strings/index.ts';
	import Drawing from './Drawing.svelte';
	import { across, HALF, HEIGHTS, INDEX, radians, refracted } from './snell.ts';

	let { alt, caption }: { alt: string; caption: string } = $props();

	const words = science.window;
	const width = Math.round(2 * HALF);
	const stated = words.summary({
		index: INDEX,
		width,
		times: across(1).toFixed(1),
		heights: HEIGHTS,
		under: HEIGHTS.map((h) => Number(refracted(h).toFixed(1)))
	});

	const EYE = 140;
	const SURFACE = 116;
	const DEPTH = 60;
	const eyeY = SURFACE + DEPTH;
	// The line of sight outside the window, in degrees from the vertical.
	const OUT = 55;
	const floor = SURFACE + 92;
	const run = (depth: number, angle: number) => depth * Math.tan(radians(angle));
	const hit = EYE + run(DEPTH, OUT);

	const rays = HEIGHTS.flatMap((height) =>
		(height === 90 ? [1] : [-1, 1]).map((side) => {
			const x = EYE + side * run(DEPTH, refracted(height));
			// A ray from the horizon runs along the surface to the edge of the picture.
			const length = height === 0 ? (side < 0 ? x : 360 - x) : 72;
			const from = [
				x + side * length * Math.cos(radians(height)),
				SURFACE - length * Math.sin(radians(height))
			];
			return { height, from, x };
		})
	);

	const arc = 30;
	const end = (side: number) =>
		`${EYE + side * arc * Math.sin(radians(HALF))} ${eyeY - arc * Math.cos(radians(HALF))}`;
</script>

<Drawing name="window" height={236} label="{alt} {stated}" {caption}>
	<text x="8" y="20" class="cd-l">{words.sky}</text>
	<line x1="0" x2="360" y1={SURFACE} y2={SURFACE} class="wd-surface" />
	{#each rays as { height, from, x }, k (k)}
		<path
			data-ray={height}
			d="M{from[0]} {from[1]}L{x} {SURFACE}L{EYE} {eyeY}"
			class="cd-line cd-s2"
		/>
	{/each}
	<path
		d="M{EYE} {eyeY}L{hit} {SURFACE}L{hit + run(floor - SURFACE, OUT)} {floor}"
		class="wd-out"
	/>
	<path d="M{end(-1)}A{arc} {arc} 0 0 1 {end(1)}" class="wd-arc" />
	<circle cx={EYE} cy={eyeY} r="5" class="wd-eye" />
	<line x1="0" x2="360" y1={floor} y2={floor} class="cd-rule" />
	<text x={hit + 46} y={SURFACE + 20} class="cd-l cd-usual">{words.mirror}</text>
	<text x={EYE} y={eyeY + 23} text-anchor="middle" class="cd-l cd-accent">
		{words.window(width)}
	</text>
	<text x="8" y={floor + 19} class="cd-ax">{words.floor}</text>
</Drawing>

<style>
	.wd-surface {
		stroke: #e8f1f5;
		stroke-width: 1.6;
	}
	.wd-out {
		fill: none;
		stroke: #9db3bf;
		stroke-width: 2;
		stroke-dasharray: 6 4;
	}
	.wd-arc {
		fill: none;
		stroke: #d7e3ea;
	}
	.wd-eye {
		fill: #e8f1f5;
	}
</style>
