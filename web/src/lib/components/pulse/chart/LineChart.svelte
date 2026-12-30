<!-- One series over the years, read by finger, pointer or arrow keys. The moment read is shared:
whoever holds it draws the same upright line through every chart of the same years. -->
<script lang="ts">
	import { keyTime, type Point } from './series.ts';

	let {
		points,
		span,
		domain,
		height,
		label,
		valuetext,
		at = null,
		read = null,
		zero = null,
		look = 'line',
		colour,
		guide = null,
		ticks = [],
		years = [],
		marks = [],
		stroke = colour,
		more = [],
		band = null,
		inset = 0,
		onread
	}: {
		points: Point[];
		// The first and last moment of the time axis, and the lowest and highest value of the other.
		span: [number, number];
		domain: [number, number];
		height: number;
		label: string;
		valuetext: string;
		at?: number | null;
		// This series' own point at that moment, where it has one.
		read?: Point | null;
		// The value a filled area stands on.
		zero?: number | null;
		// `ends` draws two known points and dots between them, to be read at neither.
		look?: 'line' | 'dots' | 'ends';
		colour: string;
		// A line drawn over the dots.
		guide?: [Point, Point] | null;
		ticks?: { value: number; text: string }[];
		years?: number[];
		marks?: { t: number; name: string }[];
		// The line's own colour, where it is not the fill's; `none` leaves it to the lines of `more`.
		stroke?: string;
		// Further lines on the same axes, under the main one: a usual, another year, dotted days.
		more?: { points: Point[]; colour: string; width?: number; dash?: string }[];
		// A filled room between two lines, as an error estimate is.
		band?: { top: Point[]; foot: Point[]; colour: string } | null;
		// Room at the start for the numbers of the ticks, which otherwise stand on the line.
		inset?: number;
		onread: (t: number | null) => void;
	} = $props();

	const uid = $props.id();
	let width = $state(1160);
	const PAD = 6;
	const x = $derived(
		(t: number) => inset + PAD + ((t - span[0]) / (span[1] - span[0])) * (width - 2 * PAD - inset)
	);
	const y = $derived(
		(v: number) => 8 + ((domain[1] - v) / (domain[1] - domain[0] || 1)) * (height - 16)
	);
	const trace = $derived((line: Point[]) =>
		line.map(([t, v], i) => `${i ? 'L' : 'M'}${x(t).toFixed(1)} ${y(v).toFixed(1)}`).join('')
	);
	const path = $derived(trace(points));
	const room = $derived(
		band && band.top.length ? `${trace(band.top)}L${trace([...band.foot].reverse()).slice(1)}Z` : ''
	);
	const area = $derived(
		zero === null || !points.length
			? ''
			: `${path}L${x(points.at(-1)![0]).toFixed(1)} ${y(zero)}L${x(points[0][0]).toFixed(1)} ${y(zero)}Z`
	);

	function point(event: PointerEvent) {
		const box = (event.currentTarget as Element).getBoundingClientRect();
		const q = (event.clientX - box.left - PAD - inset) / (box.width - 2 * PAD - inset);
		onread(span[0] + Math.max(0, Math.min(1, q)) * (span[1] - span[0]));
	}
	// A finger that is lifted gives the newest values back; a mouse does when it leaves.
	const lift = (event: PointerEvent) => event.pointerType !== 'mouse' && onread(null);

	function key(event: KeyboardEvent) {
		if (event.key === 'Escape') {
			// The first press puts the reading away; only the next one is anyone else's.
			if (at !== null) event.stopPropagation();
			return onread(null);
		}
		const to = keyTime(points, at ?? points.at(-1)?.[0] ?? span[1], event.key);
		if (to === null) return;
		event.preventDefault();
		onread(to);
	}
</script>

<div class="room" bind:clientWidth={width}>
	<svg
		viewBox="0 0 {width} {height}"
		{height}
		role="slider"
		tabindex="0"
		aria-label={label}
		aria-valuemin={Math.floor(span[0])}
		aria-valuemax={Math.ceil(span[1])}
		aria-valuenow={Math.floor(at ?? span[1])}
		aria-valuetext={valuetext}
		onpointerdown={point}
		onpointermove={point}
		onpointerup={lift}
		onpointercancel={lift}
		onpointerleave={() => onread(null)}
		onkeydown={key}
		onblur={() => onread(null)}
	>
		{#if zero !== null}
			<linearGradient id="{uid}-fill" x2="1">
				<stop stop-color={colour} stop-opacity=".2" />
				<stop offset="1" stop-color={colour} stop-opacity=".6" />
			</linearGradient>
		{/if}
		{#each years as year (year)}
			<path class="year" d="M{x(year)} 0V{height}" />
		{/each}
		{#each ticks as tick (tick.value)}
			<path class="grid" d="M0 {y(tick.value)}H{width}" />
		{/each}
		{#if zero !== null && points.length}
			<path d={area} fill="url(#{uid}-fill)" />
			<path class="zero" d="M{x(points[0][0])} {y(zero)}H{x(points.at(-1)![0])}" />
		{/if}
		{#if room}<path d={room} fill={band!.colour} />{/if}
		{#each more as other, i (i)}
			<path
				class="line"
				d={trace(other.points)}
				style:stroke={other.colour}
				style:stroke-width={other.width ?? 1.2}
				stroke-dasharray={other.dash}
			/>
		{/each}
		{#if look === 'dots'}
			{#each points as [t, v], i (i)}<circle class="voyage" cx={x(t)} cy={y(v)} r="2.1" />{/each}
		{:else if look === 'ends'}
			<path class="dotted" d="M{points.map(([t, v]) => `${x(t)} ${y(v)}`).join('L')}" />
			{#each points as [t, v] (t)}<circle class="end" cx={x(t)} cy={y(v)} r="4" />{/each}
		{:else}
			<path class="line" d={path} style:stroke />
			{#if points.length}
				<circle class="end" cx={x(points.at(-1)![0])} cy={y(points.at(-1)![1])} r="4" />
			{/if}
		{/if}
		{#if guide}
			<path
				class="guide"
				d="M{x(guide[0][0])} {y(guide[0][1])}L{x(guide[1][0])} {y(guide[1][1])}"
			/>
			<circle class="end" cx={x(guide[1][0])} cy={y(guide[1][1])} r="4" />
		{/if}
		{#each marks as mark, i (mark.name)}
			{#if mark.t >= span[0] && mark.t <= span[1]}
				<!-- Every other number stands a line lower, so that two close ones never meet. -->
				<path class="mark" d="M{x(mark.t)} {18 + (i % 2) * 15}V{height}" />
				<text class="number" x={x(mark.t)} y={13 + (i % 2) * 15} text-anchor="middle">{i + 1}</text>
			{/if}
		{/each}
		{#each ticks as tick (tick.value)}
			<text x="4" y={y(tick.value) - 3}>{tick.text}</text>
		{/each}
		{#if at !== null}
			<path class="cursor" d="M{x(at)} 0V{height}" />
			{#if read}<circle class="dot" cx={x(read[0])} cy={y(read[1])} r="6" />{/if}
		{/if}
	</svg>
</div>

<style>
	.room {
		min-inline-size: 0;
	}
	svg {
		display: block;
		overflow: visible;
		inline-size: 100%;
		/* A sideways finger reads the chart; up or down still scrolls the page. */
		touch-action: pan-y;
		cursor: crosshair;
		user-select: none;
	}
	svg:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}
	.year {
		stroke: rgb(230 247 255 / 0.08);
	}
	.grid {
		stroke: rgb(230 247 255 / 0.1);
	}
	.zero {
		stroke: rgb(230 247 255 / 0.45);
	}
	.line {
		fill: none;
		stroke-width: 2;
	}
	.guide {
		stroke: #eafff4;
		stroke-width: 2.2;
	}
	.dotted {
		fill: none;
		stroke: #c7bdf5;
		stroke-width: 1.6;
		stroke-dasharray: 3 7;
	}
	.voyage {
		fill: #b9f0d6;
		fill-opacity: 0.62;
	}
	.end {
		fill: #fff;
	}
	.mark {
		stroke: rgb(255 255 255 / 0.35);
		stroke-dasharray: 2 4;
	}
	.cursor {
		stroke: #fff;
		stroke-width: 1.2;
	}
	.dot {
		fill: var(--accent);
		stroke: #06263f;
		stroke-width: 2;
	}
	text {
		fill: #dcecf5;
		font-size: 0.72rem;
		paint-order: stroke;
		stroke: #083760;
		stroke-width: 3px;
	}
</style>
