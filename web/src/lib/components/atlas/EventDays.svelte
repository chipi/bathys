<script lang="ts">
	import { datasetName, type EvidenceRecord, type OceanEvent } from '#lib/api.ts';
	import { shortDay, squareKm } from '#lib/components/ui/format.ts';
	import StateMark from '#lib/components/ui/StateMark.svelte';
	import { heatwave as words, live } from '#lib/strings/index.ts';

	let { event, record }: { event: OceanEvent; record: EvidenceRecord } = $props();

	const WIDTH = 1000;
	const AREA = 200;
	const BARS = 80;
	const CATEGORIES = words.categories.length;
	const DAY = 86_400_000;
	// A bar's height and the line it reaches, weakest first.
	const levels = words.categories.map((name, i) => ({
		name,
		y: BARS - ((i + 1) / CATEGORIES) * BARS
	}));

	// An open event's newest days can still change, so it is drawn to the shown day.
	const cut = $derived(event.until === null ? (event.shown_day ?? null) : null);
	const inEvent = $derived(
		(event.days ?? []).filter((day) => day.in_event && day.area_km2 !== null)
	);
	const days = $derived(cut === null ? inEvent : inEvent.filter((day) => day.day <= cut));

	const drawn = $derived.by(() => {
		if (!days.length) return null;
		const first = Date.parse(days[0].day);
		const span = (Date.parse(days[days.length - 1].day) - first) / DAY + 1;
		const width = WIDTH / span;
		const at = days.map((day) => ({
			...day,
			time: Date.parse(day.day),
			x: ((Date.parse(day.day) - first) / DAY) * width
		}));
		const top = Math.max(...days.map((day) => day.area_km2!));
		const y = (size: number) => AREA - (size / top) * AREA;

		// A day with no row is a break in the line, never a line across it.
		const line = at
			.map((day, i) => {
				const joined = i > 0 && day.time - at[i - 1].time === DAY;
				const point = `${day.x + width / 2} ${y(day.area_km2!)}`;
				const alone = !joined && at[i + 1]?.time - day.time !== DAY;
				return `${joined ? 'L' : 'M'}${point}${alone ? 'h0' : ''}`;
			})
			.join('');

		const millions = (size: number) =>
			new Intl.NumberFormat('en-GB', { maximumSignificantDigits: 3 }).format(size / 1e6);
		const category = (level: number | null) =>
			level === null ? '' : (words.categories[level - 1] ?? '');
		const largest = at.reduce((most, day) => (day.area_km2! > most.area_km2! ? day : most));
		const rows = (
			[
				['first', at[0]],
				['last', at[at.length - 1]],
				['largest', largest]
			] as const
		).map(([name, day]) => ({
			name,
			when: shortDay(day.day),
			size: squareKm(day.area_km2!),
			category: category(day.category)
		}));
		const middle = at[Math.floor((at.length - 1) / 2)];
		const dated = at.length > 2 ? [at[0], middle, at[at.length - 1]] : at;

		return {
			width,
			at,
			line,
			rows,
			ticks: [top, top / 2, 0].map((size) => ({ text: millions(size), y: (y(size) / AREA) * 100 })),
			dates: dated.map((day, i) => ({
				x: ((day.x + width / 2) / WIDTH) * 100,
				text: shortDay(day.day),
				edge: i === 0 ? 'start' : i === dated.length - 1 ? 'end' : 'middle'
			})),
			categorised: at.some((day) => day.category !== null),
			direction: words.byDayDirection(
				rows[0].when,
				rows[0].size,
				rows[1].when,
				rows[1].size,
				rows[2].size
			),
			asOf: live.asOf(rows[1].when)
		};
	});
</script>

{#if inEvent.length}
	<figure>
		<h2>{words.byDay}</h2>
		{#if !drawn}
			<p class="stamp">{words.noneOld}</p>
		{:else}
			<span class="stamp">{words.sizeAxis}</span>
			<div class="plot">
				<div class="y-axis area mono" aria-hidden="true">
					{#each drawn.ticks as tick (tick.y)}
						<span style:top="{tick.y}%">{tick.text}</span>
					{/each}
				</div>
				<svg
					class="area"
					viewBox="0 0 {WIDTH} {AREA}"
					preserveAspectRatio="none"
					role="img"
					aria-label="{words.sizeAxis}. {drawn.direction}"
				>
					{#each drawn.ticks as tick (tick.y)}
						<line x1="0" x2={WIDTH} y1="{tick.y}%" y2="{tick.y}%" />
					{/each}
					<path d={drawn.line} />
				</svg>
				{#if drawn.categorised}
					<span class="stamp head">{words.categoryAxis}</span>
					<div class="y-axis bars mono" aria-hidden="true">
						{#each levels as level (level.name)}
							<span style:top="{(level.y / BARS) * 100}%">{level.name}</span>
						{/each}
					</div>
					<svg
						class="bars"
						viewBox="0 0 {WIDTH} {BARS}"
						preserveAspectRatio="none"
						role="img"
						aria-label={words.categoryAxis}
					>
						{#each levels as level (level.name)}
							<line x1="0" x2={WIDTH} y1={level.y} y2={level.y} />
						{/each}
						{#each drawn.at as day (day.day)}
							{#if day.category !== null}
								<rect
									x={day.x}
									y={levels[day.category - 1].y}
									width={drawn.width}
									height={BARS - levels[day.category - 1].y}
								>
									<title>{shortDay(day.day)}: {levels[day.category - 1].name}</title>
								</rect>
							{/if}
						{/each}
					</svg>
				{/if}
				<div class="x-axis mono" aria-hidden="true">
					{#each drawn.dates as date (date.x)}
						<span class={date.edge} style:left="{date.x}%">{date.text}</span>
					{/each}
				</div>
			</div>
			<div class="vh">
				<table>
					<caption>{words.byDayTable}</caption>
					<thead>
						<tr>
							<th scope="col">{words.byDayColumns.point}</th>
							<th scope="col">{words.byDayColumns.when}</th>
							<th scope="col">{words.byDayColumns.size}</th>
							<th scope="col">{words.byDayColumns.category}</th>
						</tr>
					</thead>
					<tbody>
						{#each drawn.rows as row (row.name)}
							<tr>
								<th scope="row">{words.byDayPoints[row.name]}</th>
								<td>{row.when}</td>
								<td>{row.size}</td>
								<td>{row.category}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
			<figcaption>
				<span class="stamp">
					{drawn.categorised ? words.byDayNote : words.noCategory}
					{#if cut}{words.heldBack(shortDay(cut))}{/if}
				</span>
				<span class="stamp">
					<StateMark state={event.state} />
					{drawn.asOf} · {datasetName(record)}
					{#if record.product_state === 'preliminary'}· {live.preliminary}{/if}
				</span>
			</figcaption>
		{/if}
	</figure>
{/if}

<style>
	figure {
		margin: 28px 0 16px;
		max-inline-size: 44rem;
	}
	h2 {
		font-size: 1.4rem;
	}
	.plot {
		display: grid;
		grid-template-columns: 9ch minmax(0, 1fr);
		column-gap: 8px;
		margin-block-start: 10px;
		font-size: 13px;
		color: var(--muted);
	}
	.head {
		grid-column: 1 / -1;
		margin-block: 14px 10px;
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
		overflow: visible;
	}
	svg.area {
		block-size: 140px;
	}
	svg.bars {
		block-size: 64px;
	}
	line,
	path {
		fill: none;
		vector-effect: non-scaling-stroke;
	}
	line {
		stroke: var(--rule);
	}
	path {
		stroke: var(--chart, var(--accent));
		stroke-width: 1.8;
		stroke-linejoin: round;
		stroke-linecap: round;
	}
	rect {
		fill: var(--warm, var(--accent));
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
	/* A phone has room for the first and the last date. */
	@media (max-width: 599px) {
		.x-axis .middle {
			display: none;
		}
	}
	figcaption {
		margin-block-start: 12px;
		display: grid;
		gap: 4px;
		overflow-wrap: anywhere;
	}
</style>
