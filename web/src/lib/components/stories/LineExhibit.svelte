<script lang="ts">
	import { stories } from '#lib/strings/index.ts';
	import type { Exhibit } from './types';

	let { exhibit }: { exhibit: Extract<Exhibit, { type: 'line' }> } = $props();

	const W = 720;
	const H = 260;
	const L = 46;
	const R = 12;
	const T = 12;
	const B = 30;

	const values = $derived(exhibit.rows.map((row) => row[1]).filter((n) => n !== null));
	const low = $derived(exhibit.min ?? Math.min(...values));
	const high = $derived(exhibit.max ?? Math.max(...values));
	const x = (k: number) => L + ((W - L - R) * k) / (exhibit.rows.length - 1);
	const y = (n: number) => T + (H - T - B) * (1 - (n - low) / (high - low));
	const every = $derived(Math.ceil(exhibit.rows.length / 8));

	// A null is a gap: the line breaks there.
	const runs = $derived(
		exhibit.rows
			.reduce<string[][]>(
				(found, [, value], k) => {
					if (value === null) found.push([]);
					else found[found.length - 1].push(`${x(k).toFixed(1)},${y(value).toFixed(1)}`);
					return found;
				},
				[[]]
			)
			.filter((run) => run.length)
	);
</script>

<figure class="s-chart s-line">
	<p class="label">{exhibit.title}</p>
	<p class="stamp">{exhibit.unit}</p>
	<svg viewBox="0 0 {W} {H}" role="img" aria-label={exhibit.alt ?? exhibit.title}>
		{#each [low, (low + high) / 2, high] as tick (tick)}
			<line class="s-grid" x1={L} x2={W - R} y1={y(tick)} y2={y(tick)} />
			<text class="s-tick" x={L - 6} y={y(tick) + 4} text-anchor="end"
				>{Number(tick.toFixed(2))}</text
			>
		{/each}
		{#if exhibit.mark}
			<line class="s-markline" x1={L} x2={W - R} y1={y(exhibit.mark[0])} y2={y(exhibit.mark[0])} />
		{/if}
		{#each runs as run (run[0])}
			<polyline class="s-path" fill="none" points={run.join(' ')} />
			{#if run.length === 1}
				<circle class="dot" cx={run[0].split(',')[0]} cy={run[0].split(',')[1]} r="2" />
			{/if}
		{/each}
		{#each exhibit.rows as [label], k (label)}
			{#if k % every === 0 || k === exhibit.rows.length - 1}
				<text class="s-tick" x={x(k)} y={H - 8} text-anchor="middle">{label}</text>
			{/if}
		{/each}
	</svg>
	{#if exhibit.mark}
		<p class="stamp s-mark">{stories.lineMark(exhibit.mark[1], exhibit.mark[0])}</p>
	{/if}
	<details class="s-values">
		<summary class="stamp">{stories.values}</summary>
		<p class="stamp">
			{exhibit.rows.map(([label, value]) => `${label}: ${value ?? stories.noValue}`).join(' · ')}
		</p>
	</details>
	<figcaption class="stamp">{exhibit.caption} {exhibit.source}.</figcaption>
</figure>

<style>
	.dot {
		fill: var(--accent);
	}
</style>
