<!-- A small drawing of one series, with no scale of its own to read: the value stands beside it. -->
<script lang="ts">
	let { values, first, last }: { values: number[]; first: string; last: string } = $props();

	const low = $derived(Math.min(...values));
	const room = $derived(Math.max(...values) - low || 1);
	const path = $derived(
		values
			.map((v, i) => {
				const x = (i / Math.max(1, values.length - 1)) * 296;
				return `${i ? 'L' : 'M'}${x.toFixed(1)} ${(108 - ((v - low) / room) * 104).toFixed(1)}`;
			})
			.join('')
	);
</script>

<svg viewBox="0 0 300 130" aria-hidden="true">
	<path d={path} />
	<text x="0" y="127">{first}</text>
	<text x="296" y="127" text-anchor="end">{last}</text>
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
	text {
		fill: var(--muted);
		font-size: 0.75rem;
	}
</style>
