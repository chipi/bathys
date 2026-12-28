<script lang="ts">
	import { science } from '#lib/strings/index.ts';
	import { arrow } from './arrow.ts';
	import Drawing from './Drawing.svelte';

	let { alt, caption }: { alt: string; caption: string } = $props();

	const words = science.orbits;
	const STILL = 84;
	// Half the wave's height, and its length from crest to crest.
	const A = 12;
	const LENGTH = 200;
	const CREST = 70;
	const surface = (x: number) => STILL - A * Math.cos((2 * Math.PI * (x - CREST)) / LENGTH);
	const wave = Array.from(
		{ length: 87 },
		(_, k) => `${k ? 'L' : 'M'}${8 + k * 4} ${surface(8 + k * 4).toFixed(1)}`
	).join('');
	// The circles of an ideal wave in deep water shrink by this rule; at half a wavelength down
	// little is left of them.
	const DEPTHS = [0, 0.15, 0.3, 0.5];
	const circles = DEPTHS.map((part) => ({
		part,
		y: STILL + part * LENGTH,
		r: A * Math.exp(-2 * Math.PI * part)
	}));
	// Under a crest the water is at the top of its circle and goes forward; in a trough, at the
	// bottom and back.
	const columns = [
		{ x: CREST, way: 1 },
		{ x: CREST + LENGTH / 2, way: -1 },
		{ x: CREST + LENGTH, way: 1 }
	];
</script>

<Drawing name="orbits" height={240} label="{alt} {words.summary}" {caption}>
	<text x="8" y="18" class="cd-ax">{words.travels}</text>
	<path d={arrow(240, 14, 290, 14)} class="cd-line cd-s1" />
	<line x1={CREST} x2={CREST + LENGTH} y1="42" y2="42" class="cd-rule" />
	{#each [CREST, CREST + LENGTH] as x (x)}
		<line x1={x} x2={x} y1="36" y2="48" class="cd-rule" />
	{/each}
	<text x={CREST + LENGTH / 2} y="36" text-anchor="middle" class="cd-ax">{words.wavelength}</text>
	<path d={wave} class="cd-line cd-s2" />
	<line x1="8" x2="352" y1={STILL + LENGTH / 2} y2={STILL + LENGTH / 2} class="cd-rule cd-dash" />
	{#each columns as { x, way } (x)}
		{#each circles as { part, y, r } (part)}
			<circle data-orbit={part} cx={x} cy={y.toFixed(1)} r={r.toFixed(2)} class="cd-line cd-s3" />
			{#if part < 0.25}
				<circle cx={x} cy={(y - way * r).toFixed(1)} r="3" class="ob-water" />
				<path
					d={arrow(x, y - way * r, x + way * (part ? 11 : 17), y - way * r, 5)}
					class="cd-line cd-s1"
				/>
			{/if}
		{/each}
	{/each}
	<text x="180" y={STILL + LENGTH / 2 + 24} text-anchor="middle" class="cd-ax">{words.half}</text>
</Drawing>

<style>
	.ob-water {
		fill: var(--ink);
	}
</style>
