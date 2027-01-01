<!-- The sea's surface year by year: every year since 1982 as a line, one drawn in red, read day by
day. The values are the server's daily bundle (route 28); without them, and without scripts, the
still and the sentences stand. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import { figureSeries, type FigureSeries } from '#lib/api.ts';
	import { imageAttrs } from '#lib/pictures.ts';
	import { interactive } from '#lib/strings/index.ts';
	import Controls from '../player/Player.svelte';
	import { player, type Player } from './play.ts';
	import type { YearsView } from './types.ts';
	import { middle, nearest, sentence, yearsOf } from './years.ts';

	let { id, years: figure }: { id: string; years: YearsView } = $props();

	const words = interactive.years;
	const longDay = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' });
	const dated = (year: number, day: number) => longDay.format(new Date(Date.UTC(year, 0, day)));
	const month = new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' });
	// The first day of each month of a common year, with its name.
	const months = [1, 32, 60, 91, 121, 152, 182, 213, 244, 274, 305, 335].map((day, k) => ({
		day,
		name: month.format(new Date(Date.UTC(2001, k, 1)))
	}));
	const DECADES = [
		{ from: 1982, colour: '#b9cbd6' },
		{ from: 1990, colour: '#93b0c4' },
		{ from: 2000, colour: '#6b91ad' },
		{ from: 2010, colour: '#4b7496' },
		{ from: 2020, colour: '#2c4a66' }
	];
	const shade = (year: number) => DECADES.findLast((d) => year >= d.from)!.colour;

	let held = $state.raw<FigureSeries | null>(null);
	let failed = $state(false);
	let sea = $state(0);
	let picked = $state<number | null>(null);
	let compared = $state(0);
	let day = $state<number | null>(null);
	let width = $state(0);
	let height = $state(0);
	let still = $state(false);
	let playing = $state(false);
	let run: Player | undefined;
	let part = 0;

	const shown = $derived(figure.seas[sea]);
	const years = $derived(
		held ? yearsOf(held.data.dates, held.data.series[shown.id], held.data.means?.[shown.id]) : []
	);
	const index = $derived(Math.min(picked ?? years.length - 1, years.length - 1));
	const year = $derived(years[index]);
	const other = $derived(years.find((y) => y.year === compared && y !== year));
	const base = $derived(middle(years, 1982, 1989));
	const read = $derived(year ? nearest(year.points, day ?? year.points.at(-1)![0]) : null);
	const warmest = $derived(Math.max(0, ...years.map((y) => y.mean)));

	const narrow = $derived(width < 560);
	// A tick in the line of the years at each ten years.
	const decades = $derived(years.flatMap((one, k) => (one.year % 10 ? [] : [k])));
	const plot = $derived(Math.max(1, width - (narrow ? 34 : 46) - 40));
	const left = $derived(narrow ? 34 : 46);
	const x = $derived((d: number) => left + ((d - 1) / 365) * plot);
	const y = $derived(
		(value: number) => ((shown.high - value) / (shown.high - shown.low)) * (height - 26) + 4
	);
	const path = $derived((points: [number, number][]) =>
		points.map(([d, v], k) => `${k ? 'L' : 'M'}${x(d).toFixed(1)} ${y(v).toFixed(1)}`).join('')
	);
	const degrees = (value: number) => words.degrees(value, shown.decimals);

	function seek(to: number) {
		run?.stop();
		picked = Math.max(0, Math.min(years.length - 1, Math.round(to)));
	}

	function toggle() {
		if (!run) return;
		if (run.playing) {
			run.stop();
			return;
		}
		if (index >= years.length - 1) picked = 0;
		part = 0;
		run.start();
	}

	function choose(k: number) {
		run?.stop();
		sea = k;
	}

	function tabKey(event: KeyboardEvent, k: number) {
		const n = figure.seas.length;
		const to = { ArrowRight: (k + 1) % n, ArrowLeft: (k + n - 1) % n, Home: 0, End: n - 1 }[
			event.key
		];
		if (to === undefined) return;
		event.preventDefault();
		choose(to);
		(event.currentTarget as HTMLElement).parentElement!.querySelectorAll('button')[to].focus();
	}

	function point(event: PointerEvent) {
		if (event.pointerType !== 'mouse' && event.buttons === 0) return;
		const box = (event.currentTarget as Element).getBoundingClientRect();
		const found = ((event.clientX - box.left - left) / plot) * 365 + 1;
		day = Math.max(1, Math.min(366, Math.round(found)));
	}

	function chartKey(event: KeyboardEvent) {
		const at = read![0];
		const to = {
			ArrowRight: at + 1,
			ArrowUp: at + 1,
			ArrowLeft: at - 1,
			ArrowDown: at - 1,
			PageUp: at + 30,
			PageDown: at - 30,
			Home: 1,
			End: 366
		}[event.key];
		if (to === undefined) return;
		event.preventDefault();
		day = Math.max(1, Math.min(366, to));
	}

	onMount(() => {
		const leave = new AbortController();
		const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
		const moved = () => {
			still = motion.matches;
			if (still) run?.stop();
		};
		// Three years a second.
		run = player(
			(passed) => {
				part += passed * 3;
				const whole = Math.floor(part);
				part -= whole;
				if (whole) picked = Math.min(years.length - 1, index + whole);
				return index < years.length - 1;
			},
			(now) => (playing = now),
			{
				request: (tick) => requestAnimationFrame(tick),
				cancel: (handle) => cancelAnimationFrame(handle)
			}
		);
		motion.addEventListener('change', moved);
		moved();
		figureSeries(id, leave.signal).then(
			(answer) => (held = answer),
			() => {
				if (!leave.signal.aborted) failed = true;
			}
		);
		return () => {
			leave.abort();
			run?.stop();
			motion.removeEventListener('change', moved);
		};
	});
</script>

<!-- One shape with and without the values, so that nothing moves when they arrive. -->
<div class="ifig-years">
	<div class={['tabs', { waiting: !held }]} role="tablist" aria-label={words.seas}>
		{#each figure.seas as one, k (one.id)}
			<button
				type="button"
				role="tab"
				id="sea-{one.id}"
				aria-selected={k === sea}
				aria-controls="sea-panel"
				tabindex={k === sea ? 0 : -1}
				onclick={() => choose(k)}
				onkeydown={(event) => tabKey(event, k)}
			>
				{one.tab}
			</button>
		{/each}
	</div>
	<div id="sea-panel" role="tabpanel" aria-labelledby="sea-{shown.id}">
		<div class="chart" bind:clientWidth={width} bind:clientHeight={height}>
			{#if year && read}
				<!-- The chart is one control: the day read from it, moved by the pointer or the arrows. -->
				<div
					class="reader"
					role="slider"
					tabindex="0"
					aria-label={words.reading}
					aria-valuemin="1"
					aria-valuemax="366"
					aria-valuenow={read[0]}
					aria-valuetext="{dated(year.year, read[0])}: {degrees(read[1])}"
					onpointermove={point}
					onpointerdown={point}
					onkeydown={chartKey}
				>
					<svg {width} {height} role="img" aria-label={words.chart(shown.heading)}>
						{#each shown.ticks as tick (tick)}
							<line class="grid" x1={left} x2={left + plot} y1={y(tick)} y2={y(tick)} />
							<text class="end" x={left - 6} y={y(tick) + 3}>{tick}°</text>
						{/each}
						{#each months as one (one.day)}
							<line class="grid" x1={x(one.day)} x2={x(one.day)} y1="4" y2={height - 22} />
							<text class="middle" x={x(one.day + 15)} y={height - 6}>
								{narrow ? one.name[0] : one.name}
							</text>
						{/each}
						{#each years as one (one.year)}
							<path class="year" d={path(one.points)} stroke={shade(one.year)} />
						{/each}
						{#if other}<path class="other" d={path(other.points)} />{/if}
						<path class="halo" d={path(year.points)} />
						<path class="chosen" d={path(year.points)} />
						<text class="name" x={x(year.points.at(-1)![0]) + 4} y={y(year.points.at(-1)![1]) + 4}>
							{year.year}
						</text>
						<line class="hair" x1={x(read[0])} x2={x(read[0])} y1="4" y2={height - 22} />
						<circle class="dot" cx={x(read[0])} cy={y(read[1])} r="4" />
						<rect class="frame" x={left} y="4" width={plot} height={height - 26} />
					</svg>
				</div>
			{:else}
				{#if figure.still.src}
					<img
						{...imageAttrs(figure.still.src, '(min-width: 960px) 960px, 100vw')}
						src={figure.still.src}
						alt={figure.still.alt}
						loading="lazy"
					/>
				{/if}
				<p class="state" role="status">{failed ? words.failed : ''}</p>
			{/if}
		</div>

		<dl class="readout">
			{#if year && read}
				<div class="red">
					<dt>{dated(year.year, read[0])}</dt>
					<dd>{degrees(read[1])}</dd>
				</div>
				{#if base.has(read[0])}
					<div>
						<dt>{words.base(year.year)}</dt>
						<dd>{words.against(read[1] - base.get(read[0])!, shown.decimals)}</dd>
					</div>
				{/if}
				{#if other}
					<div class="brown">
						<dt>{dated(other.year, read[0])}</dt>
						<dd>{degrees(nearest(other.points, read[0])[1])}</dd>
					</div>
				{/if}
			{/if}
		</dl>
		<p class="key">
			<span>{words.key}</span>
			{#each DECADES as decade (decade.from)}
				<span><i style:background={decade.colour}></i>{decade.from}</span>
			{/each}
		</p>

		<div class={['controls', { waiting: !held }]}>
			<p class="line-label">{words.line}</p>
			<div class="years-row">
				<div class="years-player">
					<Controls
						skin="plate"
						time={index}
						length={Math.max(1, years.length - 1)}
						stops={decades}
						stopNames={decades.map((k) => String(years[k].year))}
						profile={years.map((one, k) => [k, warmest - one.mean])}
						clock={String(year?.year ?? '')}
						note={year ? words.mean(degrees(year.mean)) : ''}
						playing={still ? null : playing}
						live={!!held}
						names={{
							time: words.year,
							valueText: String(year?.year ?? ''),
							previous: words.previous,
							next: words.next,
							play: words.play,
							pause: words.pause,
							replay: words.replay
						}}
						onstep={(by) => seek(index + by)}
						onseek={seek}
						ontoggle={toggle}
					/>
				</div>
				<label class="years-compare">
					<span class="vh">{words.compare}</span>
					<select bind:value={compared}>
						<option value={0}>{words.none}</option>
						{#each years.toReversed() as one (one.year)}
							<option value={one.year}>{one.year}</option>
						{/each}
					</select>
				</label>
			</div>
		</div>
	</div>

	{#each figure.seas as one (one.id)}
		<h2>{one.heading}</h2>
		{#each one.says as said (said.text)}
			<p class="says">{sentence(said, held?.data.named, held?.data.last ?? figure.to)}</p>
		{/each}
	{/each}

	<p class="evidence">
		{#if held}
			{shown.area}
			{words.evidence(held.evidence[0].credit_text, longDay.format(new Date(held.data.last)))}
			{#if held.data.preliminary.length}{words.preliminary}{/if}
			<a href={held.evidence[0].source_url} target="_blank" rel="noopener">{words.source}</a>
		{:else}
			{interactive.dataTo(longDay.format(new Date(figure.to)))}
		{/if}
	</p>
</div>

<style>
	.ifig-years {
		--serif: 'Source Serif 4', Georgia, serif;
		background: #f5f0e4;
		color: #23272b;
		border-radius: 10px;
		padding: 14px 12px;
	}
	.ifig-years a {
		color: #1f4f80;
	}
	.tabs {
		display: flex;
		gap: 4px;
		border-bottom: 1px solid #23272b;
	}
	.tabs button {
		min-height: 44px;
		padding: 6px 14px;
		border: 1px solid transparent;
		border-bottom: 0;
		background: transparent;
		color: inherit;
		font: 500 1rem/1.15 var(--serif);
		cursor: pointer;
	}
	@media (max-width: 420px) {
		.tabs button {
			flex: 1 1 0;
			min-width: 0;
			padding-inline: 4px;
			font-size: 0.9rem;
		}
	}
	.tabs button[aria-selected='true'] {
		border-color: #23272b;
		background: #fbf8f0;
		box-shadow: inset 0 3px 0 #23272b;
	}
	h2 {
		font: 600 1.3rem/1.2 var(--serif);
		margin: 14px 0 6px;
	}
	.says {
		max-width: 68ch;
		margin: 0 0 4px;
		font-family: var(--text-font);
	}
	.readout {
		display: flex;
		flex-wrap: wrap;
		gap: 6px 34px;
		margin: 10px 0 0;
		min-height: 6.6rem;
		align-content: flex-start;
		font-variant-numeric: tabular-nums;
	}
	.readout dt {
		font-size: 0.75rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
	}
	.readout dd {
		margin: 0;
		font: 600 1.7rem/1.15 var(--serif);
	}
	.red dd {
		color: #a5341f;
	}
	.brown dd {
		color: #7a4a2c;
	}
	/* The room of the chart is held before there is one. */
	.chart {
		position: relative;
		min-width: 0;
		height: 340px;
		margin-top: 8px;
	}
	.chart img {
		width: 100%;
		height: 100%;
		object-fit: contain;
		background: #fbf8f0;
	}
	.state {
		position: absolute;
		inset: auto 12px 12px;
		margin: 0;
		font: 600 0.9rem var(--text-font);
	}
	.state:empty {
		display: none;
	}
	.waiting {
		visibility: hidden;
	}
	.reader {
		touch-action: pan-y;
		cursor: crosshair;
		user-select: none;
	}
	.reader:focus-visible,
	.tabs button:focus-visible,
	select:focus-visible {
		outline: 3px solid #1b6fd1;
		outline-offset: 2px;
	}
	svg {
		display: block;
		font-size: 10px;
		fill: #4c4537;
		background: #fbf8f0;
	}
	.grid {
		stroke: #23272b;
		stroke-opacity: 0.1;
	}
	path {
		fill: none;
		stroke-linejoin: round;
	}
	.year {
		stroke-width: 0.9;
	}
	.other {
		stroke: #7a4a2c;
		stroke-width: 2;
	}
	.halo {
		stroke: #fbf8f0;
		stroke-width: 4.8;
		stroke-opacity: 0.85;
	}
	.chosen {
		stroke: #a5341f;
		stroke-width: 2.3;
	}
	.name {
		font-size: 12px;
		font-weight: 600;
		fill: #a5341f;
	}
	.hair {
		stroke: #23272b;
	}
	.dot {
		fill: #a5341f;
		stroke: #fbf8f0;
		stroke-width: 1.5;
	}
	.frame {
		fill: none;
		stroke: #23272b;
		stroke-width: 0.8;
	}
	.middle {
		text-anchor: middle;
	}
	.end {
		text-anchor: end;
	}
	.key {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 14px;
		margin: 6px 0 0;
		font-size: 0.75rem;
	}
	.key span {
		display: inline-flex;
		align-items: center;
		gap: 5px;
	}
	.key i {
		width: 22px;
		height: 3px;
	}
	.controls {
		margin-top: 14px;
	}
	.line-label {
		margin: 0;
		text-align: right;
		font: 400 0.8rem var(--serif);
	}
	.years-row {
		position: relative;
		display: flex;
		align-items: center;
		gap: 10px;
	}
	.years-player {
		flex: 1 1 auto;
		min-width: 0;
		min-height: 64px;
	}
	select {
		height: 36px;
		max-width: 7.5rem;
		padding: 0 4px;
		border: 1px solid rgb(35 39 43 / 0.45);
		border-radius: var(--radius-ctl);
		background: transparent;
		color: inherit;
		font: 600 0.75rem var(--text-font);
	}
	/* The player stacks on a narrow plate, and the small control stands beside its buttons. */
	@media (max-width: 640px) {
		.years-row {
			display: block;
		}
		.years-player {
			min-height: 150px;
		}
		.years-compare {
			position: absolute;
			right: 0;
			bottom: 4px;
		}
		select {
			max-width: 6.5rem;
		}
	}
	@media (min-width: 600px) {
		.readout {
			min-height: 3.6rem;
		}
		.chart {
			height: 460px;
		}
	}
	.evidence {
		min-height: 3rem;
		margin: 12px 0 0;
		font-size: 0.8rem;
		max-width: 100ch;
	}
</style>
