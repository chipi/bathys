<script lang="ts">
	import Drawing from './Drawing.svelte';

	let {
		name,
		rows,
		label,
		caption
	}: {
		name: string;
		// Bars from nothing, to one scale. A mark is a depth of another kind than the rest: not a bar.
		rows: { name: string; value: number; stated: string; other?: boolean; mark?: boolean }[];
		label: string;
		caption: string;
	} = $props();

	const ROW = 48;
	const L = 8;
	// Room is left at the end of the longest bar for its figure.
	const FULL = 232;
	const width = $derived((value: number) => (FULL * value) / Math.max(...rows.map((r) => r.value)));
</script>

<Drawing {name} height={rows.length * ROW + 4} {label} {caption}>
	{#each rows as row, n (row.name)}
		<text x={L} y={n * ROW + 18} class="cd-l">{row.name}</text>
		{#if row.mark}
			<line x1={L} x2={L + width(row.value)} y1={n * ROW + 34} y2={n * ROW + 34} class="br-lead" />
			<path
				data-mark={row.value}
				d="M{L + width(row.value)} {n * ROW + 26}l7 8l-7 8l-7 -8z"
				class="br-mark"
			/>
		{:else}
			<rect
				data-bar={row.value}
				x={L}
				y={n * ROW + 27}
				width={width(row.value).toFixed(2)}
				height="14"
				class={row.other ? 'br-other' : 'br-bar'}
			/>
		{/if}
		<text x={L + width(row.value) + (row.mark ? 14 : 8)} y={n * ROW + 39} class="cd-ax">
			{row.stated}
		</text>
	{/each}
</Drawing>

<style>
	.br-bar {
		fill: var(--accent);
	}
	.br-other {
		fill: none;
		stroke: var(--muted);
		stroke-width: 2;
	}
	.br-lead {
		stroke: var(--muted);
		stroke-dasharray: 3 4;
	}
	.br-mark {
		fill: var(--ink);
	}
</style>
