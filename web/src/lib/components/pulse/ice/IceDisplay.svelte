<!-- The display on the map: the ice through the year, of the pole shown or of both as a ring, over
the smallest ice of each summer. -->
<script lang="ts">
	import { ice as words } from '#lib/strings/pulse-ice.ts';
	import Reader from '../chart/Reader.svelte';
	import { nearestIndex } from '../chart/read.ts';
	import { dayOfAnyYear, longDay, month } from '../front/front.ts';
	import { curve, linePath } from './draw.ts';
	import { keepsYearBefore, lowestIsOfAll, POLES, type IceData, type Pole } from './ice.ts';

	let { data, pole }: { data: IceData; pole: Pole } = $props();

	const VIEWS = ['season', 'ring'] as const;
	let view = $state<(typeof VIEWS)[number]>('season');

	function key(event: KeyboardEvent, k: number) {
		const n = VIEWS.length;
		const to = { ArrowRight: (k + 1) % n, ArrowLeft: (k + n - 1) % n, Home: 0, End: n - 1 }[
			event.key
		];
		if (to === undefined) return;
		event.preventDefault();
		view = VIEWS[to];
		(event.currentTarget as HTMLElement).parentElement!.querySelectorAll('button')[to].focus();
	}

	const shown = $derived(data.poles[pole]);
	// What a drawing shows, for who cannot see it.
	const shows = $derived((p: Pole) =>
		words.shows(
			words.poles[p],
			longDay(data.shown),
			data.poles[p].extent.toFixed(2),
			data.poles[p].usual.toFixed(2)
		)
	);
	const year = $derived(Number(data.shown.slice(0, 4)));
	const early = $derived(keepsYearBefore(data.shown));
	const caption = $derived.by(() => {
		const low = data.poles[pole]['lowest-summer'];
		const said = words.season.caption(words.poles[pole], ...data.baseline);
		if (low === null) return said;
		const named = lowestIsOfAll(data.poles[pole], year)
			? words.season.low(low)
			: words.season.lowBefore(low, year);
		return `${said} ${named}`;
	});
	const lineOf = (p: Pole, y: number): [number, number | null][] => {
		const { days, lines, end } = data.poles[p].years;
		const held: [number, number | null][] = (lines[y] ?? []).map((v, i) => [days[i], v]);
		return y === year ? [...held.filter(([d]) => d < end[0]), end] : held;
	};

	// Through the year.
	const usual = $derived(shown['usual-line']);
	const now = $derived(lineOf(pole, year));
	const before = $derived(early ? lineOf(pole, year - 1) : []);
	const low = $derived(shown['lowest-summer'] === null ? [] : lineOf(pole, shown['lowest-summer']));
	const top = $derived(
		Math.ceil(
			Math.max(...usual.map((u) => u[3]), ...[...now, ...before, ...low].map((p) => p[1] ?? 0))
		) + 1
	);
	const x = (day: number) => 24 + (day / 366) * 298;
	const y = $derived((v: number) => 200 - (v / top) * 190);
	const at = $derived((p: [number, number | null]): [number, number] | null =>
		p[1] === null ? null : [x(p[0]), y(p[1])]
	);
	const band = $derived(
		`${linePath(usual.map((u): [number, number] => [x(u[0]), y(u[3])]))}L${[...usual]
			.reverse()
			.map((u) => `${x(u[0]).toFixed(1)} ${y(u[2]).toFixed(1)}`)
			.join('L')}Z`
	);
	const end = $derived(shown.years.end);
	const pointNear = (line: [number, number | null][], day: number) =>
		line.reduce<[number, number]>(
			(best, [d, v]) => (v !== null && Math.abs(d - day) < Math.abs(best[0] - day) ? [d, v] : best),
			[9999, 0]
		);
	// The low year is named under its own lowest point, where no other line runs.
	const lowAt = $derived(
		low.reduce<[number, number]>(
			(best, [d, v]) => (v !== null && v < best[1] ? [d, v] : best),
			[0, Infinity]
		)
	);

	// What stands at one day of the season's drawing.
	const km = (v: number) => v.toFixed(2);
	const valueOn = (line: [number, number | null][], day: number) => {
		const [d, v] = pointNear(line, day);
		return Math.abs(d - day) <= 3 ? v : null;
	};
	const ofYear = (name: number, line: [number, number | null][], day: number) => {
		const v = valueOn(line, day);
		return v === null ? words.read.none(name) : words.read.year(name, km(v));
	};
	function seasonSaid(i: number): string[] {
		const day = i + 1;
		const [, mean, low10, high90] =
			usual[
				nearestIndex(
					usual.map((u) => u[0]),
					day
				)
			];
		const out = [dayOfAnyYear(day), ofYear(year, now, day)];
		if (early) out.push(ofYear(year - 1, before, day));
		out.push(words.read.usual(km(mean)), words.read.band(km(low10), km(high90)));
		if (low.length) out.push(ofYear(shown['lowest-summer']!, low, day));
		return out;
	}
	const summerSaid = (i: number) => [words.read.year(lows[i][0], km(lows[i][1]))];

	// A label stands above whatever is drawn under it, so that no line runs through its words.
	const clearOf = (points: [number, number | null][], from: number, to: number) =>
		Math.min(
			200,
			...points
				.filter((p) => p[1] !== null && x(p[0]) >= from && x(p[0]) <= to)
				.map((p) => y(p[1]!))
		);
	const bandTop = $derived(usual.map((u): [number, number] => [u[0], u[3]]));
	const allLines = $derived([...now, ...before, ...low, ...bandTop]);

	// The year as a ring, both poles.
	const radius = (v: number) => 14 + v * 5.6;
	const round = (day: number, v: number): [number, number] => {
		const q = (day / 366) * 2 * Math.PI;
		return [radius(v) * Math.sin(q), -radius(v) * Math.cos(q)];
	};
	const rings = $derived(
		POLES.map((p) => ({
			p,
			usual: `${linePath(data.poles[p]['usual-line'].map((u) => round(u[0], u[1])))}Z`,
			before: early
				? linePath(lineOf(p, year - 1).map(([d, v]) => (v === null ? null : round(d, v))))
				: '',
			end: round(...data.poles[p].years.end),
			now: linePath(lineOf(p, year).map(([d, v]) => (v === null ? null : round(d, v))))
		}))
	);

	const labels = [0, 3, 6, 9].map((m, i) => {
		const q = ((m + 0.3) / 12) * 2 * Math.PI;
		return { name: month(m), x: (i % 2 ? 140 : 122) * Math.sin(q), y: -118 * Math.cos(q) + 4 };
	});

	// The smallest ice of each summer.
	const lows = $derived(shown.minima);
	const highest = $derived(Math.max(...lows.map((m) => m[1])) * 1.05);
	const lx = $derived((i: number) => 2 + (i / Math.max(1, lows.length - 1)) * 316);
	const ly = $derived((v: number) => 90 - (v / highest) * 66);
	const smallest = $derived(curve(lows.map(([, v], i): [number, number] => [lx(i), ly(v)])));
</script>

{#snippet yearName(name: number, x: number, y: number, look: string)}
	<text class={look} {x} {y}>{name}</text>
{/snippet}

<div class="pf-display">
	<div class="tabs" role="tablist" aria-label={words.views.name}>
		{#each VIEWS as one, k (one)}
			<button
				type="button"
				role="tab"
				id="pi-view-{one}"
				aria-selected={view === one}
				aria-controls="pi-panel"
				tabindex={view === one ? 0 : -1}
				onclick={() => (view = one)}
				onkeydown={(event) => key(event, k)}>{words.views[one]}</button
			>
		{/each}
	</div>
	<div id="pi-panel" role="tabpanel" aria-labelledby="pi-view-{view}">
		{#if view === 'season'}
			<Reader
				label={words.read.season(words.poles[pole])}
				count={366}
				page={30}
				place={(i) => ({ x: x(i + 1) / 326 })}
				find={(f) => Math.round(Math.min(366, Math.max(1, ((f * 326 - 24) / 298) * 366))) - 1}
				say={seasonSaid}
				rows={3}
			>
				<svg viewBox="0 0 326 226" role="img" aria-label="{caption} {shows(pole)}">
					{#each [5, 10, 15, 20].filter((v) => v < top) as v (v)}
						<path class="grid" d="M24 {y(v)}H322" />
						<text class="tk" x="0" y={y(v) + 4}>{v}</text>
					{/each}
					<path class="band" d={band} />
					<path class="usual" d={linePath(usual.map((u) => [x(u[0]), y(u[1])]))} />
					<path class="low" d={linePath(low.map(at))} />
					{#if early}<path class="before" d={linePath(before.map(at))} />{/if}
					<path class="now" d={linePath(now.map(at))} />
					<circle class="dot" cx={x(end[0])} cy={y(end[1])} r="4" />
					{#each [0, 3, 6, 9] as m (m)}
						<text class="tk" x={x(m * 30.5)} y="220">{month(m)}</text>
					{/each}
					<text
						class="tk mid halo"
						x={x(pole === 'N' ? 190 : 100)}
						y={Math.max(
							10,
							clearOf(
								allLines,
								x(pole === 'N' ? 190 : 100) - 60,
								x(pole === 'N' ? 190 : 100) + 60
							) - 7
						)}>{words.season.usual(...data.baseline)}</text
					>
					{#if low.length}
						<text class="tk low-name mid halo" x={x(lowAt[0])} y={Math.min(206, y(lowAt[1]) + 16)}
							>{shown['lowest-summer']}</text
						>
					{/if}
					{#if early}
						{@render yearName(
							year - 1,
							x(300),
							y(pointNear(before, 300)[1]) + 16,
							'ca was mid halo'
						)}
						{@render yearName(
							year,
							Math.min(x(end[0]) + 6, 296),
							Math.max(10, clearOf(allLines, Math.min(x(end[0]) + 6, 296) - 4, 326) - 6),
							'ca am halo'
						)}
					{:else}
						{@render yearName(
							year,
							x(Math.min(end[0], 335)),
							Math.min(198, y(pointNear(now, end[0] - 60)[1]) + 16),
							'ca am mid halo'
						)}
					{/if}
				</svg>
			</Reader>
			<p class="cap">{caption}</p>
		{:else}
			<svg
				viewBox="-163 -128 326 258"
				role="img"
				aria-label="{words.ring(year, early)} {shows('N')} {shows('S')}"
			>
				{#each [5, 10, 15] as v (v)}
					<circle class="guide" r={radius(v)} />
				{/each}
				{#each rings as ring (ring.p)}
					<path class={['area', ring.p]} d={ring.usual} />
				{/each}
				{#each rings as ring (ring.p)}
					{#if early}<path class={['turn', 'was', ring.p]} d={ring.before} />{/if}
					<path class={['turn', ring.p]} d={ring.now} />
					{#if early}<circle class="dot" cx={ring.end[0]} cy={ring.end[1]} r="3.5" />{/if}
				{/each}
				{#each labels as one (one.name)}
					<text class="tk mid" x={one.x} y={one.y}>{one.name}</text>
				{/each}
				<text class="ca" x="92" y="-74">{words.poles.N}</text>
				<text class="ca south" x="-160" y="92">{words.poles.S}</text>
			</svg>
			<p class="cap">{words.ring(year, early)}</p>
		{/if}
	</div>
	{#if lows.length > 1}
		<h2>{words.summer.title(words.poles[pole])}</h2>
		<Reader
			label={words.read.summers(words.poles[pole])}
			count={lows.length}
			place={(i) => ({ x: lx(i) / 326 })}
			find={(f) => Math.round(Math.min(1, Math.max(0, (f * 326 - 2) / 316)) * (lows.length - 1))}
			say={summerSaid}
			rows={1}
		>
			<svg
				viewBox="0 0 326 108"
				role="img"
				aria-label={words.summer.alt(
					words.poles[pole],
					lows[0][0],
					lows[0][1].toFixed(1),
					lows.at(-1)![0],
					lows.at(-1)![1].toFixed(1)
				)}
			>
				<defs>
					<linearGradient id="pi-min" x2="0" y2="1">
						<stop stop-color="#d9ecf5" stop-opacity=".5" />
						<stop offset="1" stop-color="#d9ecf5" stop-opacity=".06" />
					</linearGradient>
				</defs>
				<path d="{smallest}L318 90H2Z" fill="url(#pi-min)" />
				<path class="edge" d={smallest} />
				<circle class="dot" cx="318" cy={ly(lows.at(-1)![1])} r="4" />
				<text
					class="ca halo"
					x="2"
					y={Math.max(
						12,
						Math.min(...lows.slice(0, Math.ceil(lows.length * 0.12)).map((m) => ly(m[1]))) - 7
					)}>{lows[0][1].toFixed(1)}</text
				>
				<text
					class="ca halo end"
					x="318"
					y={Math.max(
						12,
						Math.min(...lows.slice(-Math.ceil(lows.length * 0.4)).map((m) => ly(m[1]))) - 7
					)}>{words.years.extent(lows.at(-1)![1].toFixed(1))}</text
				>
				<text class="tk" x="2" y="105">{lows[0][0]}</text>
				<text class="tk end" x="318" y="105">{lows.at(-1)![0]}</text>
			</svg>
		</Reader>
	{/if}
</div>

<style>
	.pf-display {
		padding: 8px 22px 12px;
		border: 1px solid rgb(170 215 235 / 0.22);
		border-radius: 14px;
		background: rgb(5 15 25 / 0.82);
		backdrop-filter: blur(18px) saturate(0.7);
	}
	.tabs {
		display: flex;
		gap: 22px;
		margin-block-end: 6px;
	}
	button {
		min-block-size: 44px;
		padding: 4px 0;
		border: 0;
		border-block-end: 2px solid transparent;
		background: none;
		color: #a9bfca;
		font: inherit;
		font-size: 0.9rem;
		cursor: pointer;
	}
	button[aria-selected='true'] {
		color: #fff;
		border-block-end-color: var(--accent);
	}
	button:hover {
		color: var(--accent);
	}
	button:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}
	svg {
		display: block;
		inline-size: 100%;
	}
	.cap {
		margin: 4px 0 8px;
		color: #a9bfca;
		font-size: 0.84rem;
		line-height: 1.4;
	}
	h2 {
		margin: 6px 0 4px;
		padding-block-start: 11px;
		border-block-start: 1px solid rgb(170 215 235 / 0.16);
		color: #dbe8ee;
		font-size: 0.86rem;
		font-weight: 500;
	}
	.tk {
		fill: #b9ced8;
		font-size: 11.5px;
	}
	.ca {
		fill: #fff;
		font-size: 14px;
	}
	.halo {
		paint-order: stroke;
		stroke: rgb(5 15 25 / 0.85);
		stroke-width: 3.5px;
	}
	.mid {
		text-anchor: middle;
	}
	.end {
		text-anchor: end;
	}
	.grid {
		stroke: rgb(207 230 239 / 0.12);
	}
	.band {
		fill: rgb(217 236 245 / 0.24);
	}
	.usual,
	.low,
	.now,
	.edge,
	.turn,
	.guide {
		fill: none;
	}
	.usual {
		stroke: rgb(232 244 250 / 0.75);
		stroke-width: 1.2;
		stroke-dasharray: 3 3;
	}
	.low {
		stroke: #6fb2d6;
		stroke-width: 1.4;
	}
	.now {
		stroke: #f2b84b;
		stroke-width: 2.6;
	}
	.before {
		fill: none;
		stroke: #f2b84b;
		stroke-width: 1.6;
		opacity: 0.6;
	}
	.was {
		opacity: 0.6;
	}
	.was:is(text) {
		fill: #f2b84b;
	}
	.low-name,
	.south {
		fill: #8cc4e2;
	}
	.am,
	.dot {
		fill: #f2b84b;
	}
	.edge {
		stroke: #e8f4fa;
		stroke-width: 1.8;
	}
	.guide {
		stroke: rgb(207 230 239 / 0.16);
		stroke-dasharray: 2 4;
	}
	.area.N {
		fill: rgb(232 244 250 / 0.16);
	}
	.area.S {
		fill: rgb(111 178 214 / 0.16);
	}
	.turn {
		stroke-width: 2.4;
	}
	.turn.N {
		stroke: #eef7fb;
	}
	.turn.S {
		stroke: #6fb2d6;
	}
</style>
