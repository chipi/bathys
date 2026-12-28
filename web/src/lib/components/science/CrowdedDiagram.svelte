<script lang="ts">
	import { science } from '#lib/strings/index.ts';
	import { arrow } from './arrow.ts';
	import Drawing from './Drawing.svelte';

	let { alt, caption }: { alt: string; caption: string } = $props();

	const words = science.crowded;
	const TOP = 46;
	const SIDE = 164;
	const MID = 121;
	const HEIGHTS = [66, 46, 24];
	// Where each loop meets the western and the eastern side of its box. The shapes are sketched:
	// even in the first, bunched against the west in the second.
	const OCEANS = [
		{ name: 'even', x: 8, centre: 82, west: [10, 30, 52], east: [154, 134, 112] },
		{ name: 'crowded', x: 188, centre: 52, west: [7, 18, 29], east: [154, 124, 94] }
	] as const;
	const loop = (centre: number, west: number, east: number, ry: number) =>
		`M${centre} ${MID - ry}A${east - centre} ${ry} 0 0 1 ${centre} ${MID + ry}` +
		`A${centre - west} ${ry} 0 0 1 ${centre} ${MID - ry}`;
</script>

<Drawing name="crowded" height={252} label="{alt} {words.summary}" {caption}>
	{#each OCEANS as { name, x, centre, west, east } (name)}
		{#each words[name] as line, n (line)}
			<text x={x + SIDE / 2} y={18 + n * 17} text-anchor="middle" class="cd-ax">{line}</text>
		{/each}
		<rect {x} y={TOP} width={SIDE} height="150" class="cr-box" />
		{#each HEIGHTS as ry, n (ry)}
			<path
				data-loop="{name} {west[n]} {east[n]}"
				d={loop(x + centre, x + west[n], x + east[n], ry)}
				class="cd-line cd-s2"
			/>
			<path d={arrow(x + west[n], MID + 4, x + west[n], MID - 4)} class="cd-line cd-s1" />
			<path d={arrow(x + east[n], MID - 4, x + east[n], MID + 4)} class="cd-line cd-s1" />
		{/each}
		<text {x} y={TOP + 170} class="cd-ax">{words.west}</text>
		<text x={x + SIDE} y={TOP + 170} text-anchor="end" class="cd-ax">{words.east}</text>
	{/each}
	<text x="180" y="244" text-anchor="middle" class="cd-ax">{words.equator}</text>
</Drawing>

<style>
	.cr-box {
		fill: none;
		stroke: var(--muted);
	}
</style>
