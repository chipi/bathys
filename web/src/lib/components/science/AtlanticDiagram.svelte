<script lang="ts">
	import { science } from '#lib/strings/index.ts';
	import { arrow } from './arrow.ts';
	import Drawing from './Drawing.svelte';

	let { alt, caption }: { alt: string; caption: string } = $props();

	const words = science.atlantic;
	const SEA = 56;
	const FLOOR = 228;
</script>

<Drawing name="atlantic" height={270} label="{alt} {words.summary}" {caption}>
	<text x="8" y="18" class="cd-l">{words.south}</text>
	<text x="352" y="18" text-anchor="end" class="cd-l">{words.north}</text>
	<text x="352" y="42" text-anchor="end" class="cd-ax">{words.inflow}</text>
	<path d="M8 {SEA - 6}H36L54 {FLOOR}H8z" class="at-land" />
	<line x1="36" x2="352" y1={SEA} y2={SEA} class="cd-rule" />
	<line x1="54" x2="352" y1={FLOOR} y2={FLOOR} class="cd-rule" />
	<path data-water="surface" d={arrow(212, 70, 302, 70)} class="cd-line cd-s3" />
	<path d={arrow(326, 70, 326, 124)} class="cd-line cd-s2" />
	<path data-water="north" d={arrow(318, 140, 168, 140)} class="cd-line cd-s2" />
	<path d={arrow(168, 140, 98, 74)} class="cd-line cd-s2" />
	<path data-water="antarctic" d="M50 82C66 180 86 188 130 188" class="cd-line cd-s1" />
	<path d="M130 188H262" class="cd-line cd-s1" />
	{#each words.rises as line, n (line)}
		<text x="150" y={96 + n * 17} class="cd-ax">{line}</text>
	{/each}
	<text x="352" y="160" text-anchor="end" class="cd-l">{words.northWater}</text>
	<text x="352" y="212" text-anchor="end" class="cd-l">{words.bottomWater}</text>
	<text x="8" y={FLOOR + 22} class="cd-ax">{words.sides[0]}</text>
	<text x="352" y={FLOOR + 22} text-anchor="end" class="cd-ax">{words.sides[1]}</text>
</Drawing>

<style>
	.at-land {
		fill: #3d464d;
		stroke: var(--muted);
	}
</style>
