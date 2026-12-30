<!-- The ice through the year, a line for each year, the newest in amber, with the four years of
least ice on this day. -->
<script lang="ts">
	import { ice as words } from '#lib/strings/pulse-ice.ts';
	import Reader from '../chart/Reader.svelte';
	import { nearestIndex } from '../chart/read.ts';
	import { dayOfAnyYear, longDay, month } from '../front/front.ts';
	import { linePath } from './draw.ts';
	import { keepsYearBefore, yearsTitle, type IceData, type Pole } from './ice.ts';

	let { data, pole }: { data: IceData; pole: Pole } = $props();

	let width = $state(1440);
	const H = $derived(width < 700 ? 340 : 640);
	const shown = $derived(data.poles[pole]);
	const newest = $derived(data.shown.slice(0, 4));
	const years = $derived(Object.keys(shown.years.lines).sort());
	const early = $derived(keepsYearBefore(data.shown));
	const before = $derived(early ? String(Number(newest) - 1) : null);
	const span = $derived.by(() => {
		const all = Object.values(shown.years.lines)
			.flat()
			.filter((v) => v !== null);
		return [Math.min(...all) - 0.6, Math.max(...all) + 0.4];
	});
	const x = $derived((day: number) => (day / 366) * width);
	const y = $derived((v: number) => 40 + ((span[1] - v) / (span[1] - span[0])) * (H - 96));
	const end = $derived(shown.years.end);
	const points = $derived((year: string) => {
		const held = shown.years.lines[year].map((v, i): [number, number] | null =>
			v === null ? null : [x(shown.years.days[i]), y(v)]
		);
		if (year !== newest) return held;
		return [
			...held.filter((_, i) => shown.years.days[i] < end[0]),
			[x(end[0]), y(end[1])] as [number, number]
		];
	});
	const first = $derived(Number(years[0]));
	const shade = $derived((year: string) => {
		const k = (Number(year) - first) / Math.max(1, Number(newest) - 1 - first);
		return `hsl(${200 + k * 8} ${28 + k * 44}% ${86 - k * 46}%)`;
	});
	// What stands at one day: the newest year, the year before while it is drawn, and the extremes
	// of every year.
	function said(i: number): string[] {
		const day = shown.years.days[i];
		const of = (year: string) =>
			year === newest && day > end[0] ? null : shown.years.lines[year][i];
		const line = (year: string) => {
			const v = of(year);
			return v === null || v === undefined
				? words.read.none(year)
				: words.read.year(year, v.toFixed(2));
		};
		const held = years
			.map((year): [string, number | null | undefined] => [year, of(year)])
			.filter((one): one is [string, number] => typeof one[1] === 'number');
		const out = [dayOfAnyYear(day), line(newest)];
		if (before) out.push(line(before));
		if (held.length) {
			const least = held.reduce((a, b) => (b[1] < a[1] ? b : a));
			const most = held.reduce((a, b) => (b[1] > a[1] ? b : a));
			out.push(
				words.read.least(least[0], least[1].toFixed(2)),
				words.read.most(most[0], most[1].toFixed(2))
			);
		}
		return out;
	}
	// A year's name under its line, well into what is drawn of it.
	const under = $derived((year: string) => {
		const i = Math.floor((shown.years.lines[year].length - 1) * 0.72);
		const v = shown.years.lines[year][i] ?? end[1];
		return { x: x(shown.years.days[i] ?? end[0]), y: y(v) + 30 };
	});
</script>

<section class="pi-years" aria-labelledby="pi-years-h">
	<Reader
		label={words.read.years(words.poles[pole])}
		count={shown.years.days.length}
		page={6}
		place={(i) => ({ x: shown.years.days[i] / 366 })}
		find={(f) => nearestIndex(shown.years.days, f * 366)}
		say={said}
		stand="free"
	>
		<div class="chart" bind:clientWidth={width}>
			<svg
				{width}
				height={H}
				role="img"
				aria-label="{words.years.alt(words.poles[pole], years[0], newest)} {words.shows(
					words.poles[pole],
					longDay(data.shown),
					shown.extent.toFixed(2),
					shown.usual.toFixed(2)
				)}"
			>
				{#each years.filter((year) => year !== newest && year !== before) as year (year)}
					<path class="year" d={linePath(points(year))} style:stroke={shade(year)} />
				{/each}
				{#each [5, 10, 15].filter((v) => v > span[0] && v < span[1]) as v (v)}
					<path class="level" d="M{width - 62} {y(v)}H{width}" />
					<text class="tk end halo" x={width - 8} y={y(v) - 6}>{words.years.extent(String(v))}</text
					>
				{/each}
				{#if before}
					<path class="before" d={linePath(points(before))} />
					<text class="name was" x={under(before).x} y={under(before).y}>{before}</text>
				{/if}
				<path class="now" d={linePath(points(newest))} />
				<circle cx={x(end[0]) - (early ? 0 : 4)} cy={y(end[1])} r="6" />
				{#if early}
					<text class="name new" x={x(end[0]) + 10} y={y(end[1]) - 10}>{newest}</text>
				{:else}
					<text class="name" x={under(newest).x} y={under(newest).y}>{newest}</text>
				{/if}
				{#each [0, 2, 4, 6, 8, 10] as m (m)}
					<text class="tk" x={x(m * 30.5 + 2) + 10} y={H - 12}>{month(m)}</text>
				{/each}
			</svg>
		</div>
	</Reader>
	<aside>
		<h2 id="pi-years-h">{yearsTitle(pole, shown)}</h2>
		<p class="sub">{words.years.line(years[0])}</p>
		<p class="shade">
			<span class="vh">{words.years.shade}: </span>
			<span>{years[0]}</span><i></i><span>{years.at(-2)}</span>
		</p>
		<p class="today">
			<b>{words.years.extent(shown.extent.toFixed(2))}</b>
			<span>{words.years.on(longDay(data.shown))}</span>
		</p>
		<ol>
			{#each shown.rank.least as [year, value], k (year)}
				<li>
					<span>{k + 1}</span>
					<b class={{ am: String(year) === newest }}>{year}</b>
					<small>{value.toFixed(2)}</small>
				</li>
			{/each}
		</ol>
		<p class="sub">{words.years.four}</p>
	</aside>
</section>

<style>
	.pi-years {
		position: relative;
		background: linear-gradient(#050b14, #071827 30%, #050b14);
	}
	.chart {
		min-inline-size: 0;
	}
	svg {
		display: block;
	}
	.year {
		fill: none;
		stroke-width: 1.2;
		opacity: 0.72;
	}
	.now {
		fill: none;
		stroke: #f2b84b;
		stroke-width: 3.4;
	}
	.before {
		fill: none;
		stroke: #f2b84b;
		stroke-width: 2.2;
		opacity: 0.6;
	}
	.was {
		opacity: 0.75;
	}
	circle,
	.name {
		fill: #f2b84b;
	}
	.name {
		font-size: 18px;
		text-anchor: middle;
	}
	.new {
		text-anchor: start;
	}
	.tk {
		fill: #b9ced8;
		font-size: 11.5px;
	}
	.halo {
		paint-order: stroke;
		stroke: #06111c;
		stroke-width: 3.5px;
	}
	.end {
		text-anchor: end;
	}
	.level {
		stroke: rgb(207 230 239 / 0.3);
	}
	aside {
		position: absolute;
		inset-block-end: 46px;
		inset-inline-start: var(--pf-edge);
		inline-size: 310px;
		padding: 16px 22px 12px;
		border: 1px solid rgb(170 215 235 / 0.22);
		border-radius: 14px;
		background: rgb(5 15 25 / 0.82);
		backdrop-filter: blur(16px) saturate(0.7);
	}
	h2 {
		margin: 0;
		font-size: 1.4rem;
		font-weight: 300;
	}
	p {
		margin: 4px 0;
	}
	.sub {
		color: var(--muted);
		font-size: 0.86rem;
	}
	.shade {
		display: flex;
		align-items: center;
		gap: 8px;
		color: var(--muted);
		font-size: 0.8rem;
	}
	.shade i {
		flex: 1;
		block-size: 4px;
		border-radius: 2px;
		background: linear-gradient(90deg, hsl(200 28% 86%), hsl(204 50% 63%), hsl(208 72% 40%));
	}
	.today {
		display: grid;
		margin-block-start: 8px;
		padding-block: 9px;
		border-block-start: 1px solid rgb(150 210 235 / 0.14);
		color: var(--muted);
		font-size: 0.86rem;
	}
	.today b {
		color: var(--ink);
		font-size: 1.55rem;
		font-weight: 300;
	}
	ol {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	li {
		display: flex;
		align-items: baseline;
		gap: 12px;
		padding-block: 4px;
		border-block-start: 1px solid rgb(150 210 235 / 0.14);
	}
	li span {
		inline-size: 14px;
		color: var(--muted);
		font-size: 0.84rem;
	}
	li b {
		font-size: 1.05rem;
		font-weight: 400;
	}
	li small {
		margin-inline-start: auto;
		color: var(--muted);
	}
	.am {
		color: #f2b84b;
	}
	@container pi (max-width: 56.24rem) {
		aside {
			position: static;
			inline-size: auto;
			margin: 0 var(--pf-edge);
		}
	}
</style>
