<script lang="ts">
	import { science } from '#lib/strings/index.ts';
	import Drawing from './Drawing.svelte';

	let { alt, caption }: { alt: string; caption: string } = $props();

	const words = science.colourdepth;
	const colours = science.light.colours;
	// The science article says that the figure for blue could be this instead.
	const DOUBT = 200;
	const TOP = 52;
	const y = (depth: number) => TOP + depth * 1.04;
	const L = 48;
	const COLUMN = 61;
	const bands = colours.map((c, n) => ({
		...c,
		x: L + n * COLUMN,
		sure: c.name === 'blue' ? DOUBT : c.gone
	}));
	const stated = words.summary(colours, DOUBT);
</script>

<Drawing name="colourdepth" height={362} label="{alt} {stated}" {caption}>
	<text x="8" y="18" class="cd-ax">{words.axis}</text>
	{#each [0, 100, 200] as depth (depth)}
		<line x1={L} x2="354" y1={y(depth)} y2={y(depth)} class="cd-rule" />
		<text x={L - 8} y={y(depth) + 4} text-anchor="end" class="cd-ax">{depth}</text>
	{/each}
	{#each bands as { name, colour, gone, x, sure } (name)}
		<text x={x + COLUMN / 2} y={TOP - 12} text-anchor="middle" class="cd-l">{name}</text>
		<rect
			data-band={gone}
			x={x + 12}
			y={TOP}
			width={COLUMN - 24}
			height={y(sure) - TOP}
			fill={colour}
		/>
		{#if sure < gone}
			<rect
				x={x + 12}
				y={y(sure)}
				width={COLUMN - 24}
				height={y(gone) - y(sure)}
				fill={colour}
				opacity="0.4"
			/>
		{/if}
		<text x={x + COLUMN / 2} y={y(gone) + 18} text-anchor="middle" class="cd-ax">{gone} m</text>
	{/each}
	<text x="354" y="354" text-anchor="end" class="cd-ax">{words.doubt(DOUBT)}</text>
</Drawing>
