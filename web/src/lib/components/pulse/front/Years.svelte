<!-- Every year's temperature through the year, the newest in amber, with the four warmest on this
day of the year. While the newest holds few days, the year before stays in amber beside it. -->
<script lang="ts">
	import { front as words } from '#lib/strings/pulse-front.ts';
	import Reader from '../chart/Reader.svelte';
	import { nearestIndex } from '../chart/read.ts';
	import { dayOfAnyYear, leading, longDay, month, type PulseData } from './front.ts';

	let { data }: { data: PulseData } = $props();

	let width = $state(1440);
	const H = $derived(width < 700 ? 340 : 640);

	const years = $derived(Object.entries(data.years));
	const newest = $derived(years.at(-1)!);
	const lead = $derived(leading(years, ([, points]) => points.at(-1)![0]));
	const young = $derived(lead !== newest);
	const older = $derived(years.slice(0, young ? -2 : -1));
	const span = $derived.by(() => {
		const all = years.flatMap(([, points]) => points.map(([, v]) => v));
		return [Math.min(...all) - 0.05, Math.max(...all) + 0.12];
	});
	const x = $derived((day: number) => ((day - 1) / 365) * (width - 24) + 12);
	const y = $derived((v: number) => 40 + ((span[1] - v) / (span[1] - span[0])) * (H - 80));
	const path = $derived((points: [number, number][]) =>
		points.map(([d, v], k) => `${k ? 'L' : 'M'}${x(d).toFixed(1)} ${y(v).toFixed(1)}`).join('')
	);
	// Two whole degrees inside the lines' span, or the halves where it holds one.
	const degreesAt = $derived.by(() => {
		const whole = [];
		for (let v = Math.ceil(span[0]); v <= span[1]; v++) whole.push(v);
		return whole.length > 1
			? whole.slice(-2)
			: [Math.ceil(span[0] * 2) / 2, Math.floor(span[1] * 2) / 2];
	});
	const end = $derived(newest[1].at(-1)!);

	// A year of the reader's choosing, drawn over the others.
	let chosen = $state('');
	const compared = $derived(data.years[chosen]);

	// One day in every year.
	const valueOn = (points: [number, number][], day: number) => {
		const [d, v] =
			points[
				nearestIndex(
					points.map((p) => p[0]),
					day
				)
			];
		return Math.abs(d - day) <= 2 ? v : null;
	};
	function said(i: number): string[] {
		const day = i + 1;
		const all = years
			.map(([year, points]) => [year, valueOn(points, day)] as const)
			.filter((one): one is readonly [string, number] => one[1] !== null);
		const of = (year: string) => {
			const found = all.find(([y]) => y === year);
			return found ? words.read.degrees(year, found[1].toFixed(2)) : words.read.none(year);
		};
		const out = [dayOfAnyYear(day), of(newest[0])];
		if (young) out.push(of(lead[0]));
		if (chosen && chosen !== newest[0]) out.push(of(chosen));
		if (all.length) {
			const coldest = all.reduce((a, b) => (b[1] < a[1] ? b : a));
			const warmest = all.reduce((a, b) => (b[1] > a[1] ? b : a));
			out.push(
				words.read.coldest(coldest[0], coldest[1].toFixed(2)),
				words.read.warmest(warmest[0], warmest[1].toFixed(2))
			);
		}
		return out;
	}
	const middle = $derived(lead[1][Math.floor(lead[1].length * 0.47)]);
</script>

<section class="pf-years" aria-labelledby="pf-years-h">
	<Reader
		label={words.read.years}
		count={366}
		page={30}
		place={(i) => ({ x: x(i + 1) / width })}
		find={(f) =>
			Math.round(Math.min(366, Math.max(1, ((f * width - 12) / (width - 24)) * 365 + 1))) - 1}
		say={said}
		stand="free"
	>
		<div class="chart" bind:clientWidth={width}>
			<svg {width} height={H} role="img" aria-label={words.years.alt(years[0][0], newest[0])}>
				{#each older as [year, points], k (year)}
					<path
						d={path(points)}
						style:stroke="hsl({205 - k * 0.5} 60% {24 + k * 0.72}%)"
						class="year"
					/>
				{/each}
				{#each degreesAt as v (v)}
					<path class="degree" d="M{width - 34} {y(v)}H{width}" />
					<text class="tk end" x={width - 4} y={y(v) - 5}>{v} °C</text>
				{/each}
				{#if compared}<path class="compared" d={path(compared)} />{/if}
				<path class="now" d={path(lead[1])} />
				{#if young}<path class="now" d={path(newest[1])} />{/if}
				<circle cx={x(end[0])} cy={y(end[1])} r="6" />
				<text class="name" x={x(middle[0])} y={y(middle[1]) - 16}>{lead[0]}</text>
				{#if young}<text class="name new" x={x(end[0]) + 10} y={y(end[1]) + 6}>{newest[0]}</text
					>{/if}
				{#each [0, 2, 4, 6, 8, 10] as m (m)}
					<text class="tk" x={x(m * 30.5 + 1)} y={H - 10}>{month(m)}</text>
				{/each}
			</svg>
		</div>
	</Reader>
	<aside>
		<h2 id="pf-years-h">{words.years.title}</h2>
		<p class="sub">{words.years.line(years[0][0])}</p>
		<p class="shade">
			<span class="vh">{words.years.shade}: </span>
			<span>{years[0][0]}</span><i></i><span>{older.at(-1)?.[0]}</span>
		</p>
		<p class="today">
			<b>{data.today.sst.toFixed(2)} °C</b><span>{words.years.on(longDay(data.last))}</span>
		</p>
		<ol>
			{#each data.today['same-day'] as [year, value], k (year)}
				<li>
					<span>{k + 1}</span>
					<b class={{ am: String(year) === newest[0] }}>{year}</b>
					<small>{value.toFixed(2)} °C</small>
				</li>
			{/each}
		</ol>
		<p class="sub">{words.years.four}</p>
		<label class="compare">
			{words.read.compare}
			<select bind:value={chosen}>
				<option value="">{words.read.no}</option>
				{#each years.slice(0, -1).reverse() as [year] (year)}<option value={year}>{year}</option
					>{/each}
			</select>
		</label>
	</aside>
</section>

<style>
	.pf-years {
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
		stroke-width: 1.3;
		opacity: 0.8;
	}
	.compared {
		fill: none;
		stroke: #8fe3ff;
		stroke-width: 2.6;
	}
	.compare {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
		font-size: 0.86rem;
	}
	.compare select {
		min-block-size: 44px;
		border: 1px solid rgb(170 215 235 / 0.35);
		border-radius: var(--radius-ctl);
		background: #07131f;
		color: #fff;
		font: inherit;
	}
	.now {
		fill: none;
		stroke: #f2b84b;
		stroke-width: 3.4;
	}
	circle,
	.name {
		fill: #f2b84b;
	}
	.name {
		font-size: 18px;
	}
	/* The new year's name stands among the other years' lines. */
	.new {
		paint-order: stroke;
		stroke: rgb(5 11 20 / 0.8);
		stroke-width: 4px;
	}
	.tk {
		fill: #b9ced8;
		font-size: 12.5px;
	}
	aside {
		position: absolute;
		inset-block-end: 48px;
		inset-inline-start: var(--pf-edge);
		inline-size: 330px;
		padding: 18px 22px 12px;
		border: 1px solid rgb(170 215 235 / 0.22);
		border-radius: 14px;
		background: rgb(5 15 25 / 0.82);
		backdrop-filter: blur(16px) saturate(0.7);
	}
	h2 {
		margin: 0;
		font-size: 1.5rem;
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
		block-size: 6px;
		border-radius: 3px;
		background: linear-gradient(90deg, hsl(205 60% 24%), hsl(184 60% 56%));
	}
	.degree {
		stroke: rgb(207 230 239 / 0.35);
	}
	.end {
		text-anchor: end;
	}
	.today {
		display: grid;
		margin-block-start: 10px;
		padding-block: 10px;
		border-block-start: 1px solid rgb(150 210 235 / 0.14);
		color: var(--muted);
		font-size: 0.86rem;
	}
	.today b {
		color: var(--ink);
		font-size: 1.85rem;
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
		padding-block: 6px;
		border-block-start: 1px solid rgb(150 210 235 / 0.14);
	}
	li span {
		inline-size: 14px;
		color: var(--muted);
		font-size: 0.84rem;
	}
	li b {
		font-size: 1.1rem;
		font-weight: 400;
	}
	li small {
		margin-inline-start: auto;
		color: var(--muted);
	}
	.am {
		color: #f2b84b;
	}
	@media (max-width: 899px) {
		aside {
			position: static;
			inline-size: auto;
			margin: 0 var(--pf-edge);
		}
	}
</style>
