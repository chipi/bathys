<!-- The sea off Peru week by week: the classes of a week painted between the sea floor and the land,
played along the coast's own series. The values are the server's daily bundle (routes 28 and 29);
without them, and without scripts, the still and the sentences stand. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import { figureFrames, figureSeries, type FigureSeries } from '#lib/api.ts';
	import { imageAttrs } from '#lib/pictures.ts';
	import { interactive } from '#lib/strings/index.ts';
	import Controls from '../player/Player.svelte';
	import CoastLine from './CoastLine.svelte';
	import { player, type Player } from './play.ts';
	import { across, COLOURS, down, pixels } from './timemap.ts';
	import type { MapView } from './types.ts';
	import { dated } from './years.ts';

	let { id, map: figure }: { id: string; map: MapView } = $props();

	const words = interactive.map;
	const longDay = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' });
	const day = (date: string) => longDay.format(new Date(`${date}T00:00:00Z`));

	let held = $state.raw<FigureSeries | null>(null);
	let frames = $state.raw<Record<string, Uint8Array>>({});
	let failed = $state(false);
	let edition = $state(0);
	let picked = $state<number | null>(null);
	let still = $state(false);
	let playing = $state(false);
	let canvas = $state<HTMLCanvasElement>();
	let run: Player | undefined;
	let part = 0;

	// The newest edition is the one the page opens on: the first in the file.
	const shown = $derived(figure.editions[edition]);
	const weeks = $derived.by(() => {
		if (!held) return [];
		const series = held.data.series.peru;
		return held.data.dates
			.map((date, k) => ({ date, value: series[k] ?? 0 }))
			.filter(({ date }) => {
				const year = Number(date.slice(0, 4));
				return year >= shown.first && year <= shown.last;
			});
	});
	const index = $derived(Math.min(picked ?? weeks.length - 1, weeks.length - 1));
	const week = $derived(weeks[index]);
	const years = $derived(
		weeks.flatMap((one, k) =>
			k && one.date.slice(0, 4) === weeks[k - 1].date.slice(0, 4) ? [] : [k]
		)
	);
	const grid = $derived(held?.data.map);
	const frame = $derived.by(() => {
		if (!week || !grid) return null;
		const year = week.date.slice(0, 4);
		const at = grid.frames[year]?.indexOf(week.date) ?? -1;
		const size = grid.columns * grid.rows;
		const stack = frames[year];
		return stack && at >= 0 ? stack.subarray(at * size, (at + 1) * size) : null;
	});

	// Painted small, one pixel a cell, and drawn large, so that the classes' edges are soft.
	$effect(() => {
		if (!canvas || !frame || !grid) return;
		const small = document.createElement('canvas');
		small.width = grid.columns;
		small.height = grid.rows;
		small
			.getContext('2d')!
			.putImageData(new ImageData(pixels(frame), grid.columns, grid.rows), 0, 0);
		const paint = canvas.getContext('2d')!;
		paint.clearRect(0, 0, canvas.width, canvas.height);
		paint.imageSmoothingQuality = 'high';
		paint.drawImage(small, 0, 0, canvas.width, canvas.height);
	});

	function seek(to: number) {
		run?.stop();
		picked = Math.max(0, Math.min(weeks.length - 1, Math.round(to)));
	}

	function toggle() {
		if (!run) return;
		if (run.playing) {
			run.stop();
			return;
		}
		if (index >= weeks.length - 1) picked = 0;
		part = 0;
		run.start();
	}

	function choose(k: number) {
		run?.stop();
		picked = null;
		edition = k;
	}

	function tabKey(event: KeyboardEvent, k: number) {
		const n = figure.editions.length;
		const to = { ArrowRight: (k + 1) % n, ArrowLeft: (k + n - 1) % n, Home: 0, End: n - 1 }[
			event.key
		];
		if (to === undefined) return;
		event.preventDefault();
		choose(to);
		(event.currentTarget as HTMLElement).parentElement!.querySelectorAll('button')[to].focus();
	}

	onMount(() => {
		const leave = new AbortController();
		const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
		const moved = () => {
			still = motion.matches;
			if (still) run?.stop();
		};
		// Eight weeks a second.
		run = player(
			(passed) => {
				part += passed * 8;
				const whole = Math.floor(part);
				part -= whole;
				if (whole) picked = Math.min(weeks.length - 1, index + whole);
				return index < weeks.length - 1;
			},
			(now) => (playing = now),
			{
				request: (tick) => requestAnimationFrame(tick),
				cancel: (handle) => cancelAnimationFrame(handle)
			}
		);
		motion.addEventListener('change', moved);
		moved();
		const load = async () => {
			const answer = await figureSeries(id, leave.signal);
			held = answer;
			// The newest years first: they are what the page opens on.
			const all = Object.keys(answer.data.map?.frames ?? {}).sort();
			for (const year of all.reverse()) {
				const stack = await figureFrames(id, year, answer.rev, leave.signal);
				frames = { ...frames, [year]: stack };
			}
		};
		load().catch(() => {
			if (!leave.signal.aborted) failed = true;
		});
		return () => {
			leave.abort();
			run?.stop();
			motion.removeEventListener('change', moved);
		};
	});
</script>

<!-- One shape with and without the values, so that nothing moves when they arrive. -->
<div class="ifig-map">
	<div class={['map-tabs', { waiting: !held }]} role="tablist" aria-label={words.editions}>
		{#each figure.editions as one, k (one.id)}
			<button
				type="button"
				role="tab"
				id="edition-{one.id}"
				aria-selected={k === edition}
				aria-controls="map-panel"
				tabindex={k === edition ? 0 : -1}
				onclick={() => choose(k)}
				onkeydown={(event) => tabKey(event, k)}
			>
				{one.tab}
			</button>
		{/each}
	</div>
	<div id="map-panel" role="tabpanel" aria-labelledby="edition-{shown.id}">
		<div class="map-box" role="img" aria-label={figure.alt}>
			<!-- The whole box on a wide screen; on a narrow one its eastern part, where the story is. -->
			<div class="map-layers">
				{#if frame && grid}
					{#if figure.under}<img src={figure.under} alt="" />{/if}
					<canvas bind:this={canvas} width="1152" height="544"></canvas>
					{#if figure.over}<img src={figure.over} alt="" />{/if}
					<svg aria-hidden="true">
						<line class="equator" x1="0" x2="100%" y1="{down(grid, 0)}%" y2="{down(grid, 0)}%" />
						<rect
							class="boxed"
							x="{across(grid, figure.boxed.west)}%"
							y="{down(grid, figure.boxed.north)}%"
							width="{across(grid, figure.boxed.east) - across(grid, figure.boxed.west)}%"
							height="{down(grid, figure.boxed.south) - down(grid, figure.boxed.north)}%"
						/>
						{#each figure.names as name (name.text)}
							<text class={name.kind} x="{across(grid, name.lon)}%" y="{down(grid, name.lat)}%">
								{name.text}
							</text>
						{/each}
					</svg>
				{:else if figure.still.src}
					<img
						class="map-still"
						{...imageAttrs(figure.still.src, '(min-width: 960px) 960px, 100vw')}
						src={figure.still.src}
						alt={figure.still.alt}
						loading="lazy"
					/>
				{/if}
			</div>
		</div>
		<p class="map-state" role="status">{failed ? words.failed : ''}</p>

		<p class="map-readout">
			{#if week}
				<strong>{day(week.date)}</strong>
				<span>{words.coast(words.degrees(week.value))}</span>
				{#if held!.data.preliminary.includes(week.date)}<span>{words.preliminary}</span>{/if}
			{/if}
		</p>
		<div class="map-legend" role="group" aria-label={words.legend}>
			<span>{words.cooler}</span>
			<ol>
				{#each [1, 2, 3, 0, 4, 5, 6, 7, 8, 9] as k (k)}
					<li>
						<i style:background={COLOURS[k] || '#f1eee3'}></i>
						<b>{k ? (k < 4 ? 4 - k : k - 3) : ''}</b>
					</li>
				{/each}
			</ol>
			<span>{words.warmer}</span>
		</div>
		<p class="map-key">{words.usual}. {words.boxed}. {words.equator}.</p>

		<div class={['map-controls', { waiting: !held }]}>
			<p class="map-label">{words.line}</p>
			<CoastLine
				{weeks}
				{index}
				live={!!held}
				valueText={week ? `${day(week.date)}, ${words.coast(words.degrees(week.value))}` : ''}
				onseek={seek}
			/>
			<Controls
				skin="plate"
				line={false}
				time={index}
				length={Math.max(1, weeks.length - 1)}
				stops={years}
				playing={still ? null : playing}
				live={!!held}
				names={{
					time: words.editions,
					valueText: '',
					previous: words.previous,
					next: words.next,
					play: words.play,
					pause: words.pause,
					replay: words.replay
				}}
				onstep={(by) => seek(index + by)}
				ontoggle={toggle}
			/>
		</div>
	</div>

	{#each figure.editions as one (one.id)}
		<h2>{one.heading}</h2>
		{#each one.says as said (said)}
			<p class="map-says">{dated(said, held?.data.last ?? figure.to)}</p>
		{/each}
	{/each}

	<p class="map-evidence">
		{#if held}
			{words.evidence(held.evidence[0].credit_text, day(held.data.last))}
			<a href={held.evidence[0].source_url} target="_blank" rel="noopener">{words.source}</a>
		{:else}
			{interactive.dataTo(day(figure.to))}
		{/if}
	</p>
</div>

<style>
	.ifig-map {
		--serif: 'Source Serif 4', Georgia, serif;
		background: #f5f0e4;
		color: #23272b;
		border-radius: 10px;
		padding: 14px 12px;
	}
	.ifig-map a {
		color: #1f4f80;
	}
	.map-tabs {
		display: flex;
		gap: 4px;
		border-bottom: 1px solid #23272b;
	}
	.map-tabs button {
		min-height: 44px;
		padding: 6px 14px;
		border: 1px solid transparent;
		border-bottom: 0;
		background: transparent;
		color: inherit;
		font: 500 1rem/1.15 var(--serif);
		cursor: pointer;
	}
	.map-tabs button[aria-selected='true'] {
		border-color: #23272b;
		background: #fbf8f0;
		box-shadow: inset 0 3px 0 #23272b;
	}
	.map-tabs button:focus-visible {
		outline: 3px solid #1b6fd1;
		outline-offset: 2px;
	}
	.waiting {
		visibility: hidden;
	}
	/* The room of the map is held before there is one. */
	.map-box {
		position: relative;
		aspect-ratio: 72 / 34;
		margin-top: 8px;
		border: 1px solid #23272b;
		background: #e9f0ee;
		overflow: hidden;
	}
	.map-layers {
		position: absolute;
		inset: 0 0 0 auto;
		width: 100%;
	}
	.map-layers > * {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		display: block;
	}
	.map-still {
		object-fit: cover;
	}
	svg {
		font: 600 11px var(--text-font);
		fill: #23272b;
	}
	text {
		text-anchor: middle;
		paint-order: stroke;
		stroke: #f5f0e4;
		stroke-width: 3px;
		stroke-opacity: 0.85;
		stroke-linejoin: round;
	}
	.sea {
		font: 400 13px var(--serif);
		letter-spacing: 0.14em;
		fill: #2c4a66;
	}
	.land {
		letter-spacing: 0.14em;
		fill: #3f3b31;
	}
	.equator {
		stroke: #2c4a66;
		stroke-opacity: 0.6;
		stroke-width: 0.8;
		stroke-dasharray: 7 4;
	}
	.boxed {
		fill: none;
		stroke: #23272b;
		stroke-width: 1.3;
		stroke-dasharray: 4 2.5;
	}
	.map-state {
		margin: 6px 0 0;
		font: 600 0.9rem var(--text-font);
	}
	.map-state:empty {
		margin: 0;
	}
	.map-readout {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 2px 14px;
		min-height: 2.2rem;
		margin: 10px 0 0;
		font-variant-numeric: tabular-nums;
	}
	.map-readout strong {
		font: 600 1.6rem/1.15 var(--serif);
	}
	.map-legend {
		display: flex;
		align-items: flex-start;
		gap: 8px;
		margin-top: 6px;
		font-size: 0.65rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
	}
	.map-legend ol {
		display: flex;
		flex: 0 1 260px;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.map-legend li {
		flex: 1;
		text-align: center;
	}
	.map-legend i {
		display: block;
		height: 10px;
		box-shadow: inset 0 0 0 0.5px rgb(35 39 43 / 0.3);
	}
	.map-legend b {
		font-weight: 400;
	}
	.map-key {
		margin: 4px 0 0;
		font-size: 0.75rem;
	}
	.map-controls {
		margin-top: 12px;
	}
	.map-label {
		margin: 0;
		text-align: right;
		font: 400 0.8rem var(--serif);
	}
	h2 {
		font: 600 1.3rem/1.2 var(--serif);
		margin: 14px 0 6px;
	}
	.map-says {
		max-width: 68ch;
		margin: 0 0 4px;
		font-family: var(--text-font);
	}
	.map-evidence {
		min-height: 3rem;
		margin: 12px 0 0;
		font-size: 0.8rem;
	}
	.map-legend > span {
		white-space: nowrap;
	}
	/* The box from 116 degrees west to the coast: 48 of its 72 degrees. */
	@media (max-width: 640px) {
		.map-box {
			aspect-ratio: 48 / 34;
		}
		.map-layers {
			width: 150%;
		}
		svg {
			font-size: 8px;
		}
		.sea {
			font-size: 9px;
		}
	}
</style>
