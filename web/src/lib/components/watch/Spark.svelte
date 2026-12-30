<!-- A small drawing of one or two lines on one scale, a value a month, with no scale to read: the
value stands beside it. -->
<script lang="ts">
	import type { Line } from '#lib/watch/types.ts';

	let { lines, height = 130 }: { lines: Line[]; height?: number } = $props();

	const values = $derived(lines.flatMap((line) => line.values).filter((v) => v !== null));
	const low = $derived(Math.min(...values));
	const room = $derived(Math.max(...values) - low || 1);
	const long = $derived(Math.max(2, ...lines.map((line) => line.values.length)));
	const foot = $derived(height - 22);
	const path = $derived((line: Line) => {
		let pen = false;
		return line.values
			.map((v, i) => {
				if (v === null) return ((pen = false), '');
				const x = (i / (long - 1)) * 296;
				const step = pen ? 'L' : 'M';
				pen = true;
				return `${step}${x.toFixed(1)} ${(foot - ((v - low) / room) * (foot - 4)).toFixed(1)}`;
			})
			.join('');
	});
</script>

<svg viewBox="0 0 300 {height}" aria-hidden="true">
	{#each lines as line, i (line.key)}
		<path class={{ second: i > 0 }} d={path(line)} />
	{/each}
</svg>

<style>
	svg {
		display: block;
		inline-size: 100%;
	}
	path {
		fill: none;
		stroke: var(--accent);
		stroke-width: 1.6;
	}
	.second {
		stroke: var(--muted);
		stroke-width: 1.2;
		stroke-dasharray: 4 3;
	}
</style>
