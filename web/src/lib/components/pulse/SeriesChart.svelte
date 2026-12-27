<script lang="ts">
	import { datasetName, type Baseline, type Series, type SeriesPoint } from '#lib/api.ts';
	import { ask, type Asked } from '#lib/components/ui/ask.ts';
	import { degrees, percent, shortDay, years } from '#lib/components/ui/format.ts';
	import Citation from '#lib/components/ui/Citation.svelte';
	import StateMark from '#lib/components/ui/StateMark.svelte';
	import { live, pulse as words } from '#lib/strings/index.ts';
	import { draw, HEIGHT, isPartial, WIDTH } from './chart.ts';
	import Choices from './Choices.svelte';
	import {
		addressOf,
		inRange,
		KINDS,
		loadSeries,
		SERIES_ID,
		type Charted,
		type Range
	} from './view.ts';

	interface Props {
		// Null until the browser has read the address: a prerendered page asks nothing.
		range: Range | null;
		kind: Charted;
		// The share's alone; the other series keep the baseline of the address for their links.
		baseline?: Baseline;
		initial?: Asked<Series>;
	}

	let { range, kind, baseline = '1982-2011', initial = { phase: 'before' } }: Props = $props();

	let answered = $state<Asked<Series> | null>(null);
	let attempt = $state(0);

	const ready = $derived(range !== null);
	const all = $derived(range === 'all');

	$effect(() => {
		void attempt;
		if (!ready) return;
		// Only the share is asked again when the baseline changes.
		const [of, whole, against] = [kind, all, kind === 'share' ? baseline : undefined];
		return ask(
			(leave) => loadSeries(of, whole, leave, against),
			(next) => (answered = next)
		);
	});

	const asked = $derived.by((): Asked<Series> => {
		const held = answered ?? initial;
		// The other series' answer stays until the next request has begun.
		return held.phase === 'answered' &&
			(held.answer.series_id !== SERIES_ID[kind] ||
				(kind === 'share' && held.answer.climatology !== baseline))
			? { phase: 'asking' }
			: held;
	});

	const shown = $derived.by(() => {
		if (asked.phase !== 'answered') return null;
		const { answer } = asked;
		const records = new Map(answer.evidence.map((record) => [record.id, record]));
		// A value without its evidence record is not shown (TA §contracts/evidence-record).
		const points = inRange(
			answer.points.filter((point) => records.has(point.evidence_id)),
			range ?? '1y'
		);
		if (!points.length) return null;

		const monthly = answer.step === 'month';
		const when = (point: SeriesPoint) => {
			const day = shortDay(point.day);
			return monthly ? day.slice(day.indexOf(' ') + 1) : day;
		};
		const [first, last] = [points[0], points[points.length - 1]];
		const unfinished = isPartial(last, answer.step) ? last : null;
		const named = (point: SeriesPoint) =>
			point === unfinished ? words.soFar(when(point)) : when(point);
		const share = kind === 'share';
		const written = (number: number, digits: number) =>
			share ? percent(number, digits) : degrees(number, digits, answer.climatology !== null);
		const value = (point: SeriesPoint) => written(point.value, share ? 1 : 2);
		const drawn = draw(points, answer.step);
		const used = points.map((point) => records.get(point.evidence_id)!);
		return {
			drawn,
			monthly,
			state: answer.state,
			title: (monthly ? words.monthly : words.charts)[kind],
			direction: words.direction(value(first), named(first), value(last), named(last)),
			rows: (
				[
					['first', first],
					['last', last],
					['lowest', drawn.lowest],
					['highest', drawn.highest]
				] as const
			).flatMap(([name, point]) =>
				point ? [{ name, when: named(point), value: value(point) }] : []
			),
			ticks: drawn.ticks.map((tick) => ({
				y: (tick.y / HEIGHT) * 100,
				text: written(tick.value, tick.digits)
			})),
			dates: drawn.dated.map((i) => ({
				x: (drawn.at[i].x / WIDTH) * 100,
				text: when(points[i]),
				edge: i === 0 ? 'start' : i === points.length - 1 ? 'end' : 'middle'
			})),
			unit: share
				? words.shareUnit(years(answer.climatology ?? ''))
				: answer.climatology
					? words.against(years(answer.climatology))
					: words.celsius,
			area: share ? live.shareArea : words.area,
			asOf: live.asOf(when(last)),
			records: used,
			sources: [...new Set(used.map(datasetName))],
			early: points.some((point) => point.product_state === 'preliminary'),
			partial: unfinished && words.partial(named(unfinished), unfinished.days!),
			wholeOnly: points.some((point) => isPartial(point, answer.step))
		};
	});

	const title = $derived(shown?.title ?? (all ? words.monthly : words.charts)[kind]);
	const switches = $derived(
		(kind === 'share' ? [] : KINDS).map((other) => ({
			href: addressOf(range ?? '1y', other, baseline),
			label: words.series[other],
			chosen: other === kind
		}))
	);
</script>

<figure class="series">
	<div class="head">
		<h3>{title}</h3>
		{#if switches.length}<Choices name={words.seriesName} choices={switches} />{/if}
	</div>

	{#if asked.phase === 'before'}
		<p class="stamp hold"><StateMark state="unavailable" /> {words.source}</p>
	{:else if asked.phase === 'asking'}
		<p class="stamp hold" aria-busy="true">{live.loading}</p>
	{:else if asked.phase === 'failed'}
		<div class="hold">
			<p class="stamp"><StateMark state="unavailable" /> {live.failed}</p>
			<button type="button" class="retry" onclick={() => attempt++}>{live.retry}</button>
		</div>
	{:else if !shown}
		<p class="stamp hold"><StateMark state="unavailable" /> {words.noPoints}</p>
	{:else}
		<div class="plot">
			<div class="y-axis mono" aria-hidden="true">
				{#each shown.ticks as tick (tick.y)}
					<span style:top="{tick.y}%">{tick.text}</span>
				{/each}
			</div>
			<svg
				viewBox="0 0 {WIDTH} {HEIGHT}"
				preserveAspectRatio="none"
				role="img"
				aria-label={words.summary(shown.title, shown.direction)}
			>
				{#each shown.ticks as tick (tick.y)}
					<line class="grid" x1="0" x2={WIDTH} y1="{tick.y}%" y2="{tick.y}%" />
				{/each}
				{#if shown.drawn.zero !== null}
					<line class="zero" x1="0" x2={WIDTH} y1={shown.drawn.zero} y2={shown.drawn.zero} />
				{/if}
				<path class="line" d={shown.drawn.line} />
				<path class="line early" d={shown.drawn.preliminary} />
			</svg>
			<div class="x-axis mono" aria-hidden="true">
				{#each shown.dates as date (date.x)}
					<span class={date.edge} style:left="{date.x}%">{date.text}</span>
				{/each}
			</div>
		</div>
		<div class="vh">
			<table>
				<caption>{words.table}</caption>
				<thead>
					<tr>
						<th scope="col">{words.columns.point}</th>
						<th scope="col">{words.columns.when}</th>
						<th scope="col">{words.columns.value}</th>
					</tr>
				</thead>
				<tbody>
					{#each shown.rows as row (row.name)}
						<tr>
							<th scope="row">{words.points[row.name]}</th>
							<td>{row.when}</td>
							<td>{row.value}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		<figcaption>
			<span class="stamp">
				{shown.unit}
				{shown.area}
				{#if shown.monthly}{words.months}{/if}
				{#if shown.early}{words.preliminary}{/if}
				{#if shown.partial}{shown.partial}{/if}
				{#if shown.wholeOnly}{words.wholeOnly}{/if}
			</span>
			<span class="stamp">
				<StateMark state={shown.state} />
				{shown.asOf} · {shown.sources.join(' · ')}
			</span>
			<Citation records={shown.records} named />
		</figcaption>
	{/if}
</figure>

<style>
	.series {
		margin: 0;
		min-inline-size: 0;
	}
	/* The room of the drawn chart and its lines, held from the start (RFC-015 §5). */
	@media (scripting: enabled) {
		.series {
			min-block-size: 545px;
		}
		@media (min-width: 390px) {
			.series {
				min-block-size: 505px;
			}
		}
		@media (min-width: 600px) {
			.series {
				min-block-size: 465px;
			}
		}
		@media (min-width: 900px) {
			.series {
				min-block-size: 510px;
			}
		}
	}
	.head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 8px 16px;
		margin-block-end: 20px;
	}
	h3 {
		font-size: 1.1rem;
	}
	.hold {
		display: grid;
		align-content: center;
		justify-items: center;
		gap: 8px;
		min-block-size: 220px;
		margin: 0;
		border: 1px solid var(--rule);
		border-radius: var(--radius-ctl, 10px);
		text-align: center;
	}
	.hold p {
		margin: 0;
	}
	.retry {
		min-block-size: 44px;
		padding: 0 14px;
		font: 0.9rem var(--text-font);
		color: var(--ink);
		background: none;
		border: 1px solid var(--rule);
		border-radius: var(--radius-ctl, 10px);
		cursor: pointer;
	}
	.plot {
		display: grid;
		grid-template-columns: 9ch minmax(0, 1fr);
		column-gap: 8px;
		font-size: 13px;
		color: var(--muted);
	}
	.y-axis {
		position: relative;
	}
	.y-axis span {
		position: absolute;
		right: 0;
		transform: translateY(-50%);
		white-space: nowrap;
	}
	svg {
		display: block;
		inline-size: 100%;
		block-size: 220px;
		overflow: visible;
	}
	@media (min-width: 900px) {
		svg {
			block-size: 300px;
		}
		.hold {
			min-block-size: 300px;
		}
	}
	line,
	path {
		fill: none;
		vector-effect: non-scaling-stroke;
	}
	.grid {
		stroke: var(--rule);
	}
	.zero {
		stroke: var(--muted);
		stroke-dasharray: 4 4;
	}
	.line {
		stroke: var(--chart, var(--accent));
		stroke-width: 1.8;
		stroke-linejoin: round;
		stroke-linecap: round;
	}
	.early {
		stroke-opacity: 0.45;
	}
	.x-axis {
		grid-column: 2;
		position: relative;
		block-size: 1.6em;
		margin-block-start: 8px;
	}
	.x-axis span {
		position: absolute;
		white-space: nowrap;
	}
	.x-axis .middle {
		transform: translateX(-50%);
	}
	.x-axis .end {
		transform: translateX(-100%);
	}
	figcaption {
		margin-block-start: 12px;
		overflow-wrap: anywhere;
	}
</style>
