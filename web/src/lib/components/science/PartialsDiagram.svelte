<script lang="ts">
	import { science } from '#lib/strings/index.ts';
	import Drawing from './Drawing.svelte';

	let { alt, caption }: { alt: string; caption: string } = $props();

	const words = science.partials;
	// Dry air in per cent; the last is what the first two leave of a hundred.
	const GASES = [
		{ name: words.nitrogen, share: 78 },
		{ name: words.oxygen, share: 21 },
		{ name: words.rest, share: 1 }
	];
	const BASE = 342;
	const BAR = 56;
	const WIDTH = 52;
	const bars = [
		{ total: 1, x: 108, side: 'end', at: 100 },
		{ total: 4, x: 202, side: 'start', at: 262 }
	] as const;
	const segments = (total: number) =>
		GASES.map((gas, n) => {
			const below = GASES.slice(0, n).reduce((sum, g) => sum + g.share, 0);
			const height = (gas.share / 100) * total * BAR;
			return {
				...gas,
				pressure: ((gas.share * total) / 100).toFixed(2),
				y: BASE - (below / 100) * total * BAR - height,
				height
			};
		});
	const stated = words.summary(
		bars.map(({ total }) => ({ total, gases: segments(total).slice(0, 2) }))
	);
</script>

<Drawing name="partials" height={372} label="{alt} {stated}" {caption}>
	{#each GASES as gas, n (gas.name)}
		<rect x="8" y={8 + n * 22} width="14" height="14" class="pd-g{n}" />
		<text x="30" y={20 + n * 22} class="cd-ax">{gas.name}</text>
	{/each}
	{#each bars as bar (bar.total)}
		{#each segments(bar.total) as part, n (part.name)}
			<rect
				data-segment="{bar.total}-{part.share}"
				x={bar.x}
				y={part.y}
				width={WIDTH}
				height={part.height}
				class="pd-g{n}"
			/>
			{#if n < 2}
				<text
					x={bar.at}
					y={part.y + part.height / 2 + (bar.total === 1 && n === 1 ? -5 : 5)}
					text-anchor={bar.side}
					class="cd-ax">{words.bar(part.pressure)}</text
				>
			{/if}
		{/each}
		<text x={bar.x + WIDTH / 2} y={BASE + 22} text-anchor="middle" class="cd-l">
			{words.at(bar.total)}
		</text>
	{/each}
	<line x1="160" x2="254" y1={BASE - BAR} y2={BASE - BAR} class="cd-line cd-s3 cd-dash" />
	<line x1="100" x2="262" y1={BASE} y2={BASE} class="cd-rule" />
</Drawing>

<style>
	.pd-g0 {
		fill: var(--muted);
	}
	.pd-g1 {
		fill: var(--accent);
	}
	.pd-g2 {
		fill: var(--ink);
	}
</style>
