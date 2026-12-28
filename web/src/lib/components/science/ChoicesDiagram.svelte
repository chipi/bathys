<script lang="ts">
	import { science } from '#lib/strings/index.ts';
	import { CHOSEN, LINES, SERIES } from './choices.ts';
	import Drawing from './Drawing.svelte';

	let { alt, caption }: { alt: string; caption: string } = $props();

	const words = science.choices;
	const x = (year: number) => 20 + year * 4.75;
	const TOP = Math.max(...SERIES);
	// Each graph has its title, then 80 units of room.
	const y = (panel: number, value: number) => panel * 116 + 106 - (80 * value) / TOP;
	const series = (panel: number) =>
		SERIES.map((v, year) => `${x(year).toFixed(1)},${y(panel, v).toFixed(1)}`).join(' ');
	// Flat through each year, so that a step of the line stands upright.
	const line = (panel: number) =>
		LINES[panel]
			.map((v, year) => {
				const at = y(panel, v).toFixed(1);
				return `${year ? 'L' : 'M'}${x(year - 0.5).toFixed(1)} ${at}H${x(year + 0.5).toFixed(1)}`;
			})
			.join('');
</script>

<Drawing name="choices" height={430} label="{alt} {words.summary}" {caption}>
	{#each words.titles as title, panel (title)}
		<text x="8" y={panel * 116 + 18} class="cd-l">{title}</text>
		<rect
			x={x(-0.5)}
			y={panel * 116 + 24}
			width={x(CHOSEN - 0.5) - x(-0.5)}
			height="86"
			class="ch-chosen"
		/>
		<line x1="14" x2="14" y1={panel * 116 + 24} y2={panel * 116 + 110} class="cd-rule" />
		<line x1="14" x2="352" y1={panel * 116 + 110} y2={panel * 116 + 110} class="cd-rule" />
		<polyline points={series(panel)} class="ch-series" />
		<path d={line(panel)} class="cd-line cd-s1" />
		{#each SERIES as value, year (year)}
			{#if value > LINES[panel][year]}
				<circle
					data-above="{panel}:{year}"
					cx={x(year).toFixed(1)}
					cy={y(panel, value).toFixed(1)}
					r="3"
					class="ch-above"
				/>
			{/if}
		{/each}
	{/each}
	<rect x="8" y="356" width="18" height="12" class="ch-chosen" />
	<text x="34" y="367" class="cd-ax">{words.chosen}</text>
	<line x1="8" x2="26" y1="381" y2="381" class="cd-line cd-s1" />
	<text x="34" y="386" class="cd-ax">{words.line}</text>
	<circle cx="17" cy="400" r="3" class="ch-above" />
	<text x="34" y="405" class="cd-ax">{words.above}</text>
	<text x="8" y="425" class="cd-ax">{words.axes}</text>
</Drawing>

<style>
	.ch-chosen {
		fill: rgba(157, 179, 191, 0.2);
	}
	.ch-series {
		fill: none;
		stroke: #9db3bf;
		stroke-width: 1;
	}
	.ch-above {
		fill: var(--accent);
	}
</style>
