<!-- One wide chart of the daily values, read day by day: above average, temperature or the share in a
heatwave, over thirty days, a year or since 2020. -->
<script lang="ts">
	import { oceanSeries, type Baseline, type Series, type SeriesPoint } from '#lib/api.ts';
	import { degrees, percent, shortDay, years } from '#lib/components/ui/format.ts';
	import { parts } from '../chart/spot.ts';
	import { keyStep, reading } from '../chart/read.ts';
	import { pulse, live } from '#lib/strings/index.ts';
	import { front } from '#lib/strings/pulse-front.ts';
	import { BASELINES, inRange, RANGES, SERIES_ID, type Charted, type Range } from '../view.ts';

	let {
		kind = $bindable('anomaly'),
		range = $bindable('1y'),
		baseline = $bindable('1982-2011'),
		ready,
		initial = null
	}: {
		kind?: Charted;
		range?: Range;
		baseline?: Baseline;
		// Not before the browser has read the address.
		ready: boolean;
		initial?: SeriesPoint[] | null;
	} = $props();

	const words = front.look;
	const KINDS = ['anomaly', 'sst', 'share'] as const;
	const FIRST_YEAR = 2020;

	let answered = $state.raw<{ key: string; points: SeriesPoint[] } | null>(null);
	let failed = $state(false);
	let attempt = $state(0);
	let picked = $state<number | null>(null);
	let width = $state(1160);

	const whole = $derived(range === 'all');
	const key = $derived(`${kind} ${whole} ${kind === 'share' ? baseline : ''}`);

	// A window longer than a year is answered by months, so the days since 2020 are asked year by
	// year.
	async function load(leave: AbortSignal): Promise<SeriesPoint[]> {
		const against = kind === 'share' && baseline !== BASELINES[0] ? { baseline } : {};
		const ask = async (window: { from?: string; to?: string }) => {
			const series: Series = await oceanSeries(SERIES_ID[kind], { ...window, ...against }, leave);
			const held = new Set(series.evidence.map((record) => record.id));
			// A value without its evidence record is not shown (TA §contracts/evidence-record).
			return series.points.filter((point) => held.has(point.evidence_id));
		};
		if (!whole) return ask({});
		const last = new Date().getUTCFullYear();
		const each = await Promise.all(
			Array.from({ length: last - FIRST_YEAR + 1 }, (_, k) =>
				ask({ from: `${FIRST_YEAR + k}-01-01`, to: `${FIRST_YEAR + k}-12-31` })
			)
		);
		return each.flat();
	}

	$effect(() => {
		void attempt;
		if (!ready) return;
		const asked = key;
		const leave = new AbortController();
		failed = false;
		load(leave.signal).then(
			(points) => (answered = { key: asked, points }),
			() => {
				if (!leave.signal.aborted) failed = true;
			}
		);
		return () => leave.abort();
	});

	const points = $derived(
		inRange(initial ?? (answered?.key === key ? answered.points : []), range)
	);
	const share = $derived(kind === 'share');
	const written = $derived((v: number, digits: number) =>
		share ? percent(v, digits) : degrees(v, digits, kind === 'anomaly')
	);
	const value = $derived((point: SeriesPoint) => written(point.value, share ? 1 : 2));

	const height = $derived(width < 700 ? 260 : 340);
	// The values' names stand in a column of their own, so that no line runs over them.
	const LEFT = 52;
	const TOP = 34;
	const FOOT = 30;
	const low = $derived(share ? 0 : points.reduce((a, p) => Math.min(a, p.value), Infinity) - 0.05);
	const high = $derived(points.reduce((a, p) => Math.max(a, p.value), -Infinity));
	const x = $derived(
		(k: number) => LEFT + (k / Math.max(1, points.length - 1)) * (width - LEFT - 8)
	);
	const y = $derived((v: number) => TOP + ((high - v) / (high - low || 1)) * (height - TOP - FOOT));
	const line = (from: number, to: number) =>
		points
			.slice(from, to)
			.map((p, k) => `${k ? 'L' : 'M'}${x(from + k).toFixed(1)} ${y(p.value).toFixed(1)}`)
			.join('');
	const early = $derived(points.findIndex((p) => p.product_state !== 'final'));
	const solid = $derived(early < 0 ? points.length : early + 1);
	const highest = $derived(points.findIndex((p) => p.value === high));
	const at = $derived(Math.min(picked ?? points.length - 1, points.length - 1));
	const read = $derived(points[at]);

	const ticks = $derived.by(() => {
		if (!points.length) return [];
		const span = high - low;
		const rough = span / 4;
		const power = 10 ** Math.floor(Math.log10(rough));
		const step = power * ([1, 2, 5, 10].find((m) => m * power >= rough) ?? 10);
		const out = [];
		for (let n = Math.ceil(low / step); n * step <= high; n++) {
			if (n * step > 0 || !share) out.push(n * step);
		}
		const digits = Math.max(0, -Math.floor(Math.log10(step) + 1e-9));
		return out.map((v) => ({ v, text: written(v, digits) }));
	});
	const marks = $derived.by(() => {
		const starts = points.flatMap((p, k) => {
			const length = range === 'all' ? 4 : range === '1y' ? 7 : 10;
			const first =
				range === '30d'
					? k % 7 === 0
					: !k || p.day.slice(0, length) !== points[k - 1].day.slice(0, length);
			return first ? [k] : [];
		});
		const every = range === '1y' && width < 700 ? 3 : range === 'all' && width < 500 ? 2 : 1;
		const shown = starts.filter((_, k) => k % every === 0);
		// A window that opens late in a month would set its name against the next: that one is left out.
		if (shown.length > 1 && x(shown[1]) - x(shown[0]) < 34) shown.shift();
		return shown.map((k) => {
			const day = shortDay(points[k].day);
			return {
				k,
				text:
					range === 'all'
						? points[k].day.slice(0, 4)
						: range === '1y'
							? day.split(' ')[1]
							: day.replace(/ \d{4}$/, '')
			};
		});
	});

	// The line at the day read breaks off where it would cross "preliminary" at the right edge.
	let mark = $state<SVGTextElement>();
	let marked = $state(72);
	$effect(() => {
		if (mark) marked = mark.getComputedTextLength();
	});
	const stretches = $derived.by(() => {
		if (!read) return '';
		const at_x = x(at);
		const from = y(read.value);
		const word = { left: width - marked, top: height - FOOT - 17, width: marked, height: 14 };
		return parts(at_x, height - FOOT, early >= 0 ? [word] : [])
			.filter(([top, to]) => to - Math.max(top, from) > 2)
			.map(([top, to]) => `M${at_x} ${Math.max(top, from)}V${to}`)
			.join('');
	});

	// Read as every chart of Pulse is; lifting the finger returns to the newest day.
	const behaviour = reading({
		at: (x) => {
			const q = (x * width - LEFT) / (width - LEFT - 8);
			picked = Math.round(Math.max(0, Math.min(1, q)) * (points.length - 1));
		},
		key: (pressed) => {
			const to = keyStep(picked === null ? null : at, points.length, pressed, 30);
			if (to !== null) picked = to;
			return to !== null;
		},
		away: () => (picked = null),
		held: () => picked !== null
	});

	const choose = (change: () => void) => {
		picked = null;
		change();
	};
	const rows = $derived(
		points.length
			? ([
					['first', points[0]],
					['last', points.at(-1)!],
					['lowest', points.reduce((a, p) => (p.value < a.value ? p : a))],
					['highest', points[highest]]
				] as const)
			: []
	);
</script>

<section class="pf-look" aria-labelledby="pf-look-h">
	<h2 id="pf-look-h">{words.title}</h2>
	<div class="pickers">
		<div class="pf-tabs" role="group" aria-label={words.what}>
			{#each KINDS as one (one)}
				<button type="button" aria-pressed={kind === one} onclick={() => choose(() => (kind = one))}
					>{words.kinds[one]}</button
				>
			{/each}
		</div>
		<div class="right">
			{#if share}
				<div class="pf-tabs" role="group" aria-label={pulse.baselineName}>
					{#each BASELINES as one (one)}
						<button
							type="button"
							aria-pressed={baseline === one}
							onclick={() => choose(() => (baseline = one))}>{years(one)}</button
						>
					{/each}
				</div>
			{/if}
			<div class="pf-tabs" role="group" aria-label={pulse.rangeName}>
				{#each RANGES as one (one)}
					<button
						type="button"
						aria-pressed={range === one}
						onclick={() => choose(() => (range = one))}>{pulse.ranges[one]}</button
					>
				{/each}
			</div>
		</div>
	</div>

	<div
		class="room"
		style:min-height={points.length || !(failed || answered?.key === key) ? `${height}px` : null}
		bind:clientWidth={width}
	>
		{#if points.length && read}
			<svg
				{width}
				{height}
				role="slider"
				tabindex="0"
				aria-label={words.slider}
				aria-valuemin="0"
				aria-valuemax={points.length - 1}
				aria-valuenow={at}
				aria-valuetext="{shortDay(read.day)}: {value(read)}"
				{@attach behaviour}
			>
				<defs>
					<linearGradient id="pf-look-fill" x2="0" y2="1">
						<stop stop-color="#c9413f" stop-opacity=".8" />
						<stop offset=".5" stop-color="#df8a4a" stop-opacity=".4" />
						<stop offset="1" stop-color="#df8a4a" stop-opacity="0" />
					</linearGradient>
				</defs>
				{#each ticks as tick (tick.v)}
					<path class="grid" d="M{LEFT} {y(tick.v)}H{width}" />
					<text class="tk end" x={LEFT - 8} y={y(tick.v) + 4}>{tick.text}</text>
				{/each}
				{#each marks as mark (mark.k)}
					<text class="tk" x={x(mark.k)} y={height - 8}>{mark.text}</text>
				{/each}
				<path
					fill="url(#pf-look-fill)"
					d="{line(0, points.length)}L{x(points.length - 1)} {height - FOOT}L{LEFT} {height -
						FOOT}Z"
				/>
				<path class="line" d={line(0, solid)} />
				{#if early >= 0}
					<path class="line early" d={line(early, points.length)} />
					<text bind:this={mark} class="tk end" x={width} y={height - FOOT - 6}
						>{words.preliminary}</text
					>
				{/if}
				<circle class="top" cx={x(highest)} cy={y(high)} r="4" />
				<text
					class={['ca', { end: x(highest) > width / 2 }]}
					x={x(highest) + (x(highest) > width / 2 ? -10 : 10)}
					y={TOP - 12}>{words.highest(value(points[highest]), shortDay(points[highest].day))}</text
				>
				<path class="now" d={stretches} />
				<circle class="dot" cx={x(at)} cy={y(read.value)} r="5" />
			</svg>
			<p class="read" aria-live="polite"><b>{value(read)}</b> <span>{shortDay(read.day)}</span></p>
		{:else if initial || answered?.key === key}
			<!-- Answered, with nothing in it: that is said, not waited for. -->
			<p class="ground">{words.none}</p>
		{:else if failed}
			<p class="ground">{words.failed}</p>
			<button type="button" class="retry" onclick={() => attempt++}>{live.retry}</button>
		{:else}
			<p class="stamp" aria-busy="true">{live.loading}</p>
		{/if}
	</div>

	<p class="note">
		{words.move}
		{#if share}
			{baseline === BASELINES[0] ? words.lessInstead : words.less}
		{:else}
			{kind === 'sst' ? words.sst : words.anomaly}
		{/if}
		{#if points.length}{words.to(shortDay(points.at(-1)!.day))}{/if}
	</p>

	{#if rows.length}
		<div class="vh">
			<table>
				<caption>{words.table}: {words.kinds[kind]}</caption>
				<thead>
					<tr>
						<th scope="col">{pulse.columns.point}</th>
						<th scope="col">{pulse.columns.when}</th>
						<th scope="col">{pulse.columns.value}</th>
					</tr>
				</thead>
				<tbody>
					{#each rows as [name, one] (name)}
						<tr>
							<th scope="row">{pulse.points[name]}</th>
							<td>{shortDay(one.day)}</td>
							<td>{value(one)}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}
</section>

<style>
	.ground {
		margin: 0 0 8px;
		padding: 28px 20px;
		border: 1px solid rgb(170 215 235 / 0.16);
		border-radius: 14px;
		background: rgb(170 215 235 / 0.05);
	}
	h2 {
		margin: 0 0 8px;
		font-size: 2rem;
		font-weight: 300;
	}
	.pickers {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 4px 26px;
		margin-block-end: 16px;
	}
	.room {
		position: relative;
		min-inline-size: 0;
	}
	svg {
		display: block;
		overflow: visible;
		touch-action: pan-y;
		cursor: crosshair;
	}
	svg:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 4px;
	}
	.grid {
		stroke: rgb(207 230 239 / 0.1);
	}
	.tk {
		fill: #b9ced8;
		font-size: 12.5px;
	}
	.ca {
		fill: #fff;
		font-size: 13px;
	}
	.end {
		text-anchor: end;
	}
	.line {
		fill: none;
		stroke: #ffd0a0;
		stroke-width: 1.7;
		stroke-linejoin: round;
	}
	.early {
		stroke-dasharray: 2 3;
	}
	.top {
		fill: #f2b84b;
	}
	.now {
		stroke: rgb(255 255 255 / 0.5);
	}
	.dot {
		fill: #fff;
	}
	.read {
		display: flex;
		align-items: baseline;
		gap: 10px;
		margin: 6px 0 0;
	}
	.read b {
		font-size: 1.7rem;
		font-weight: 300;
	}
	.read span,
	.note {
		color: var(--muted);
		font-size: 0.9rem;
	}
	.right {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 44px;
	}
	.retry {
		min-block-size: 44px;
		padding: 0 14px;
	}
</style>
