<!-- The drawn lines of the column: the sea's surface, the depth lines, the axis, and each thing's mark
joined to its label. One for each of the two layouts, and hidden from a screen reader. -->
<script lang="ts">
	import { isPale, SIZES } from './layout.ts';
	import type { ColumnView, Layout } from './types.ts';

	let { column, layout }: { column: ColumnView; layout: Layout } = $props();

	const stage = $derived(column[layout]);
	const gap = $derived(SIZES[layout].gap);

	const swell = (at: number) =>
		`M0 ${at}${Array.from({ length: 24 }, () => ' q 9 -1.6 18 0 t 18 0').join('')}`;

	const marks = $derived(
		column.things.map((thing) => {
			const { y, top, side, pale } = thing[layout];
			const label = top + 11;
			return {
				group: thing.group,
				y,
				side,
				ink: pale ? '#e4edf0' : '#23272b',
				deep: isPale(thing.depth),
				path: `M0 ${y} L${side * 7} ${y} L${side * (gap - 9)} ${label} L${side * (gap - 4)} ${label}`
			};
		})
	);
</script>

<svg class="marks {layout}" width="100%" height={stage.height} aria-hidden="true">
	<line x1="0" x2="100%" y1="0.5" y2="0.5" stroke="#2c4a66" />
	<path d={swell(4)} fill="none" stroke="#3f6788" stroke-opacity="0.35" stroke-width="0.6" />
	<path d={swell(8)} fill="none" stroke="#3f6788" stroke-opacity="0.2" stroke-width="0.6" />
	{#each stage.lines as line, k (k)}
		<line
			x1="0"
			x2="100%"
			y1={line.y}
			y2={line.y}
			stroke={line.pale ? '#dbe8ea' : '#4f7391'}
			stroke-opacity={line.firm ? 0.34 : 0.14}
			stroke-width={line.firm ? 0.8 : 0.5}
		/>
	{/each}
	<line
		x1="50%"
		x2="50%"
		y1="0"
		y2={stage.height}
		stroke="#567c98"
		stroke-opacity="0.45"
		stroke-width="0.8"
	/>
	<svg x="50%" overflow="visible">
		{#each marks as mark, k (k)}
			<path d={mark.path} fill="none" stroke={mark.ink} stroke-opacity="0.6" stroke-width="0.7" />
			{#if mark.group === 'animal'}
				<circle cx="0" cy={mark.y} r="4" fill={mark.deep ? '#fbf8f0' : '#2c4a66'} />
			{:else if mark.group === 'craft'}
				<circle
					cx="0"
					cy={mark.y}
					r="3.8"
					fill={mark.deep ? '#23272b' : '#f5f0e4'}
					stroke={mark.deep ? '#fbf8f0' : '#23272b'}
					stroke-width="1.6"
				/>
			{:else}
				<rect
					x="-3.6"
					y={mark.y - 3.6}
					width="7.2"
					height="7.2"
					fill={mark.deep ? '#ecd7a8' : '#7a5c3c'}
					transform="rotate(45 0 {mark.y})"
				/>
			{/if}
		{/each}
	</svg>
</svg>
