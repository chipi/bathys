<!-- The year in five seas on one scale, and across the Pacific at the Equator. -->
<script lang="ts">
	import { front as words } from '#lib/strings/pulse-front.ts';
	import {
		dayBeside,
		daysBetween,
		month,
		monthsFrom,
		peruFirst,
		signed,
		type PulseData
	} from './front.ts';
	import { across } from './paint.ts';
	import Reader from '../chart/Reader.svelte';
	import { nearestIndex } from '../chart/read.ts';
	import Under from './Under.svelte';

	let { data }: { data: PulseData } = $props();

	const SEAS = ['peru', 'nino34', 'carib', 'med', 'ocean'] as const;
	type View = 'seas' | 'pacific' | 'under';
	let view = $state<View>('seas');

	const underWay = $derived(data['el-nino']['under-way']);
	const views = $derived<View[]>(
		underWay && data['sea-under'] ? ['seas', 'pacific', 'under'] : ['seas', 'pacific']
	);
	const first = $derived(peruFirst(data));
	const days = $derived(data.seas.days);
	// The twelve months the rows and the streams below share, to the last day held.
	const span = $derived(daysBetween(days[0], days.at(-1)!));
	const x = $derived((day: string) => (daysBetween(days[0], day) / span) * 1000);
	const dated = $derived((day: string) => dayBeside(day, data.last));
	// The year of a showing off Peru that was not the newest day's.
	const then = $derived(
		first && first.peru.slice(0, 4) !== data.last.slice(0, 4) ? first.peru.slice(0, 4) : null
	);
	const top = $derived(Math.max(6.3, ...SEAS.flatMap((s) => data.seas[s] as number[])));
	const y = $derived((v: number) => 70 - (v / top) * 66);
	const rows = $derived(
		SEAS.map((sea) => {
			const values = data.seas[sea] as number[];
			const line = values
				.map((v, k) => `${k ? 'L' : 'M'}${x(days[k]).toFixed(1)} ${y(v).toFixed(1)}`)
				.join('');
			const [name, note] = words.nino.seas[sea];
			const since =
				first && sea === 'peru'
					? `+2 °C: ${dated(first.peru)}`
					: first && sea === 'nino34'
						? `${note}, +2 °C: ${dated(first.equator)}`
						: underWay || sea !== 'nino34'
							? note
							: words.nino.seas.nino34[1];
			return { sea, name, note: since, values, line, last: values.at(-1)! };
		})
	);
	const months = $derived(
		monthsFrom(days[0], days.at(-1)!).map((one) => ({ ...one, at: x(one.day) }))
	);

	// One day, read in all five.
	const across5 = $derived(days.map((day) => daysBetween(days[0], day) / span));
	const said = (k: number) => [
		dated(days[k]),
		...rows.map((row) => words.read.degrees(row.name, signed(row.values[k])))
	];

	// The day a finger reads: each sea's figure says that day's value.
	let held = $state<number | null>(null);

	let canvas = $state<HTMLCanvasElement>();
	// Twice the size it is shown at on a wide screen.
	const W = 2320;
	const HIGH = 820;

	$effect(() => {
		if (!canvas) return;
		const { columns, values } = data.pacific;
		canvas
			.getContext('2d')!
			.putImageData(new ImageData(across(values, columns, W, HIGH), W, HIGH), 0, 0);
	});

	const place = (lon: number) =>
		((lon - data.pacific.west) / (data.pacific.east - data.pacific.west)) * 100;
	const lastRow = $derived(
		data.pacific.values.slice(-data.pacific.columns).filter((v) => v !== null) as number[]
	);
	const warmest = $derived(signed(Math.max(...lastRow) / 10));

	function key(event: KeyboardEvent, k: number) {
		const n = views.length;
		const to = { ArrowRight: (k + 1) % n, ArrowLeft: (k + n - 1) % n, Home: 0, End: n - 1 }[
			event.key
		];
		if (to === undefined) return;
		event.preventDefault();
		view = views[to];
		(event.currentTarget as HTMLElement).parentElement!.querySelectorAll('button')[to].focus();
	}
</script>

<section class="pf-nino" aria-labelledby="pf-nino-h">
	<h2 id="pf-nino-h">{underWay ? words.nino.title : words.nino.titleNot}</h2>
	<div class="pf-tabs" role="tablist" aria-label={words.nino.views.name}>
		{#each views as one, k (one)}
			<button
				type="button"
				role="tab"
				id="pf-nino-{one}"
				aria-selected={view === one}
				aria-controls="pf-nino-panel"
				tabindex={view === one ? 0 : -1}
				onclick={() => (view = one)}
				onkeydown={(event) => key(event, k)}
			>
				{words.nino.views[one]}
			</button>
		{/each}
	</div>
	<div id="pf-nino-panel" role="tabpanel" aria-labelledby="pf-nino-{view}">
		{#if view === 'seas'}
			<p class="lead">
				{words.nino.lead}
				{first
					? words.nino.first(
							dayBeside(first.peru, then ? first.peru : data.last),
							dayBeside(first.equator, then ? first.peru : data.last),
							then
						)
					: ''}
				{words.nino.below}
			</p>
			<Reader
				label={words.read.seas}
				count={days.length}
				place={(i) => ({ x: across5[i] })}
				find={(f) => nearestIndex(across5, f)}
				say={said}
				shown={(k) => [dated(days[k])]}
				rows={1}
				bind:at={held}
			>
				<div class="rows">
					{#each rows as row (row.sea)}
						<div class="row">
							<p>
								<span>{row.name}</span><small>{row.note}</small><b
									>{signed(held === null ? row.last : (row.values[held] ?? row.last))} °C</b
								>
							</p>
							<svg viewBox="0 0 1000 80" preserveAspectRatio="none" aria-hidden="true">
								<defs>
									<linearGradient
										id="pf-heat-{row.sea}"
										gradientUnits="userSpaceOnUse"
										x1="0"
										x2="0"
										y1={y(top)}
										y2={y(0)}
									>
										<stop stop-color="#a02a4a" />
										<stop offset=".45" stop-color="#d2553f" />
										<stop offset=".8" stop-color="#dd9a55" stop-opacity=".8" />
										<stop offset="1" stop-color="#dd9a55" stop-opacity=".25" />
									</linearGradient>
								</defs>
								{#each months as one (one.day)}<path class="month" d="M{one.at} 0V80" />{/each}
								<path class="base" d="M0 {y(0)}H1000" />
								<path
									fill="url(#pf-heat-{row.sea})"
									d="M0 {y(0)}{row.line.replace('M', 'L')}L1000 {y(0)}Z"
								/>
								<path class="line" d={row.line} />
							</svg>
						</div>
					{/each}
					<p class="months" aria-hidden="true">
						{#each months as one (one.day)}
							<span class={{ thin: one.thin, end: one.at > 950 }} style:left="{one.at / 10}%">
								{month(one.m)}
								{#if one.year}<small>{one.year}</small>{/if}
							</span>
						{/each}
					</p>
				</div>
			</Reader>
			<div class="vh">
				<table>
					<caption>{words.nino.lead}</caption>
					<thead>
						<tr>
							<th scope="col">{words.nino.day}</th>
							{#each rows as row (row.sea)}<th scope="col">{row.name}</th>{/each}
						</tr>
					</thead>
					<tbody>
						{#each days as day, k (day)}
							{#if k % 7 === 0 || k === days.length - 1}
								<tr>
									<th scope="row">{dated(day)}</th>
									{#each rows as row (row.sea)}<td>{signed(row.values[k])} °C</td>{/each}
								</tr>
							{/if}
						{/each}
					</tbody>
				</table>
			</div>
		{:else if view === 'under'}
			<Under />
		{:else}
			<p class="lead">{words.nino.pacific}</p>
			<div
				class="across"
				role="img"
				aria-label={words.nino.pacificAlt(
					dated(data.pacific.days[0]),
					dated(data.pacific.days.at(-1)!),
					warmest
				)}
			>
				<canvas bind:this={canvas} width={W} height={HIGH}></canvas>
				{#each months.filter((one) => !one.thin) as one (one.day)}
					<span class={{ end: one.at > 950 }} style:top="{one.at / 10}%">
						{month(one.m, 'long')}
						{one.year ?? ''}
					</span>
				{/each}
			</div>
			<div class="places" aria-hidden="true">
				{#each [140, 180, 270] as lon, i (lon)}
					<span class={['at', { thin: i === 1 }]} style:left="{place(lon)}%"
						>{words.nino.places[i]}</span
					>
				{/each}
				<span class="end">{words.nino.places[3]}</span>
			</div>
			<p class="scale">
				<span>{words.nino.cooler}</span><i></i><span>{words.baselineAcross}</span><i class="w"
				></i><span>{words.nino.warmer('5')}</span>
			</p>
		{/if}
	</div>
</section>

<style>
	h2 {
		margin: 0 0 4px;
		font-size: 2rem;
		font-weight: 300;
	}
	.lead {
		max-inline-size: 70ch;
		margin: 14px 0;
		color: var(--muted);
	}
	.row {
		position: relative;
		border-block-end: 1px solid transparent;
	}
	.row p {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 4px 10px;
		margin: 0;
		padding-block-start: 8px;
		font-size: 0.92rem;
	}
	.row small {
		color: var(--muted);
		font-size: 0.78rem;
	}
	.row b {
		margin-inline-start: auto;
		font-size: 1.2rem;
		font-weight: 300;
	}
	svg {
		display: block;
		inline-size: 100%;
		block-size: 64px;
		overflow: visible;
	}
	path {
		vector-effect: non-scaling-stroke;
	}
	.month {
		stroke: rgb(207 230 239 / 0.08);
	}
	.base {
		stroke: rgb(207 230 239 / 0.22);
	}
	.line {
		fill: none;
		stroke: #ffd9a8;
		stroke-width: 1.5;
	}
	.months {
		position: relative;
		block-size: 2.8em;
		margin: 4px 0 0;
		color: var(--muted);
		font-size: 0.75rem;
	}
	.months span {
		position: absolute;
		line-height: 1.3;
	}
	.months small {
		display: block;
		font-size: inherit;
	}
	.months .end {
		transform: translateX(-100%);
		text-align: end;
	}
	@media (max-width: 599px) {
		.months .thin {
			display: none;
		}
	}
	.across {
		position: relative;
	}
	canvas {
		display: block;
		inline-size: 100%;
		block-size: 410px;
	}
	.across span {
		position: absolute;
		left: 10px;
		padding-block-start: 4px;
		font-size: 0.75rem;
		color: #e3edf1;
		text-shadow: 0 0 4px #06131f;
	}
	.across .end {
		transform: translateY(-100%);
	}
	.places {
		position: relative;
		block-size: 22px;
		font-size: 0.75rem;
		color: var(--muted);
	}
	.places span {
		position: absolute;
		inset-block-start: 4px;
		white-space: nowrap;
	}
	.places .at {
		transform: translateX(-50%);
	}
	.places .end {
		right: 0;
	}
	.scale {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 10px;
		margin: 8px 0 0;
		color: var(--muted);
		font-size: 0.82rem;
	}
	.scale i {
		inline-size: 60px;
		block-size: 6px;
		border-radius: 3px;
		background: linear-gradient(90deg, #265c96, #18222c);
	}
	.scale i.w {
		inline-size: 120px;
		background: linear-gradient(90deg, #18222c, #ce924e, #dd683c, #c63a3e, #8c1e4a);
	}
	@media (max-width: 599px) {
		.places .thin {
			display: none;
		}
		.places .at:first-child {
			transform: none;
			left: 0 !important;
		}
	}
</style>
