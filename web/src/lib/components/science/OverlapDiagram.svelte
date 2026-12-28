<script lang="ts">
	import { science } from '#lib/strings/index.ts';
	import Drawing from './Drawing.svelte';
	import { shark } from './shark.ts';

	let { alt, caption }: { alt: string; caption: string } = $props();

	const words = science.overlap;
	// Degrees over which the views of the two eyes overlap, as measured in 2009.
	const SCALLOPED = 32;
	const ORDINARY = [10, 11] as const;
	const APEX = 218;
	const REACH = 150;
	// A blind area remains in front of the snout, so the shared view begins ahead of it.
	const GAP = 30;
	const sharks = [
		{
			x: 92,
			head: 'bar' as const,
			width: 34,
			angle: SCALLOPED,
			name: words.scalloped,
			stated: words.about(SCALLOPED)
		},
		{
			x: 268,
			head: 'point' as const,
			width: 26,
			angle: ORDINARY[0],
			name: words.ordinary,
			stated: words.pair(ORDINARY[0], ORDINARY[1])
		}
	];
	const wedge = (x: number, angle: number) => {
		const half = REACH * Math.tan((angle * Math.PI) / 360);
		const near = GAP * Math.tan((angle * Math.PI) / 360);
		return `M${x - near} ${APEX - GAP}L${x - half} ${APEX - REACH}L${x + half} ${APEX - REACH}L${x + near} ${APEX - GAP}Z`;
	};
</script>

<Drawing name="overlap" height={376} label="{alt} {words.summary(SCALLOPED, ORDINARY)}" {caption}>
	{#each sharks as { x, head, width, angle, name, stated } (name)}
		<text {x} y="18" text-anchor="middle" class="cd-l">{name}</text>
		<text {x} y="40" text-anchor="middle" class="cd-ax">{stated}</text>
		<path data-wedge={angle} d={wedge(x, angle)} class="ov-wedge" />
		<path transform="translate({x} {APEX})" d={shark(head, width, 122)} class="ov-shark" />
	{/each}
	<rect x="42" y="355" width="16" height="12" class="ov-wedge" />
	<text x="66" y="366" class="cd-ax">{words.both}</text>
</Drawing>

<style>
	.ov-wedge {
		fill: color-mix(in srgb, var(--accent) 30%, transparent);
		stroke: var(--accent);
	}
	.ov-shark {
		fill: var(--muted);
	}
</style>
