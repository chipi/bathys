<!-- The day's map at a third of the column: it says where, and leads to Pulse for the large one. -->
<script lang="ts">
	import { watch as words } from '#lib/strings/watch.ts';
	import type { MapInfo } from '#lib/watch/types.ts';

	let { id, info, grid }: { id: string; info: MapInfo; grid: Uint8Array } = $props();

	// Each product's classes, from the lowest; a place in none is drawn pale.
	const COLOURS: Record<string, string[]> = {
		'marine-heatwaves': ['#deaa58', '#e77034', '#cd3034', '#8e164a'],
		'places-today': ['#f2b84b', '#e6f4f7'],
		'ocean-floats': ['#e6f4f7'],
		'reef-heat': ['#ffb896', '#ff847a', '#f2587c']
	};
	// A point of no class, and what the key calls it.
	const NONE: Record<string, [string, string]> = {
		'reef-heat': ['#a9f0e6', words.map.under],
		'places-today': ['#6f8796', words.map.notWorkedOut]
	};
	const none = $derived(NONE[id]);
	const LAND = 255;
	// The longitude at the map's left edge.
	const FROM = 20;
	const colours = $derived(COLOURS[id] ?? []);

	const rgba = (hex: string) => [
		...[1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16)),
		255
	];

	let canvas = $state<HTMLCanvasElement>();
	$effect(() => {
		if (!canvas) return;
		// A pixel to a cell, in flat colours: at this size the large map's lines would only speckle.
		const day = new ImageData(info.columns, info.rows);
		const ground = { land: rgba('#25303e'), sea: rgba('#0d1e30') };
		const classes = colours.map(rgba);
		// Turned so that the Pacific is whole, in the middle.
		const turn = Math.round((((FROM - info.west + 720) % 360) / 360) * info.columns);
		for (let i = 0; i < info.columns * info.rows; i++) {
			const column = i % info.columns;
			const code = grid[i - column + ((column + turn) % info.columns)];
			day.data.set(code === LAND ? ground.land : (classes[code - 1] ?? ground.sea), i * 4);
		}
		canvas.getContext('2d')!.putImageData(day, 0, 0);
	});

	const cell = $derived(360 / info.columns);
	const dots = $derived(
		// The floats' dots are in the grid already.
		(id === 'ocean-floats' ? [] : info.points).map((point) => ({
			name: point.name,
			x: ((point.lon - FROM + 720) % 360) / cell,
			y: (info.north - point.lat) / cell,
			r: point.code ? 16 : 10,
			fill: colours[point.code - 1] ?? none?.[0]
		}))
	);
</script>

<div class="map" role="img" aria-label={info.sentence}>
	<canvas bind:this={canvas} width={info.columns} height={info.rows}></canvas>
	{#if dots.length}
		<svg viewBox="0 0 {info.columns} {info.rows}">
			{#each dots as dot (dot.name)}
				<circle cx={dot.x} cy={dot.y} r={dot.r} fill={dot.fill} />
			{/each}
		</svg>
	{/if}
</div>
<ul class="key">
	{#each info.classes as one (one.code)}
		<li><i style:background={colours[one.code - 1]}></i>{one.word}</li>
	{/each}
	{#if none}<li><i style:background={none[0]}></i>{none[1]}</li>{/if}
</ul>

<style>
	.map {
		position: relative;
		line-height: 0;
	}
	canvas {
		display: block;
		inline-size: 100%;
		block-size: auto;
	}
	svg {
		position: absolute;
		inset: 0;
		inline-size: 100%;
		block-size: 100%;
	}
	circle {
		stroke: #030913;
		stroke-width: 3;
	}
	.key {
		display: flex;
		flex-wrap: wrap;
		gap: 0 12px;
		margin: 6px 0 0;
		padding: 0;
		list-style: none;
		color: var(--muted);
		font-size: 0.75rem;
	}
	i {
		display: inline-block;
		inline-size: 10px;
		block-size: 10px;
		margin-inline-end: 6px;
	}
</style>
