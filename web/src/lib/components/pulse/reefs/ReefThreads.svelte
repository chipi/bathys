<!-- A thread for each reef since the first year: it swells with the heat of each year. The pale
bands are the global bleaching events; under it the counts by decade. -->
<script lang="ts">
	import { reefs as words } from '#lib/strings/pulse-reefs.ts';
	import Reader from '../chart/Reader.svelte';
	import { countWords } from '../front/front.ts';
	import { colour } from './paint.ts';
	import {
		decades,
		DYING,
		lastLabel,
		record,
		title,
		yearOf,
		yearSaid,
		type Reef,
		type ReefData
	} from './reefs.ts';

	let { data }: { data: ReefData } = $props();

	let width = $state(1440);
	let edge = $state(58);
	const narrow = $derived(width < 700);
	const years = $derived(data.reefs[0].years.length);
	const x0 = $derived(narrow ? edge : edge + 212);
	const x1 = $derived(width - edge);
	const X = $derived((i: number) => x0 + ((i + 0.5) / years) * (x1 - x0));
	// Narrow, each reef's name stands over its own thread.
	const row = $derived(narrow ? 40 : 27);

	const laid = $derived.by(() => {
		let y = 96;
		const groups = Object.entries(words.threads.seas).flatMap(([key, name]) => {
			const list = data.reefs.filter((r) => r.sea === key).sort((a, b) => a.lon - b.lon);
			if (!list.length) return [];
			const head = y;
			// Narrow, the years are marked again under each sea's heading.
			y += narrow ? 30 : 24;
			const rows = list.map((reef) => {
				const at = (y += row) - row + (narrow ? 28 : 0);
				return { reef, y: at };
			});
			y += 10;
			return [{ key, name, head, rows }];
		});
		return { groups, height: y + 30 };
	});

	function thread(reef: Reef, at: number): string {
		const step = 8;
		const up: string[] = [];
		const down: string[] = [];
		reef.years.forEach((weeks, i) => {
			for (let k = 0; k < step; k++) {
				const t = k / step - 0.5;
				const swell = (Math.min(weeks, 27) / 27) * 23 * Math.cos(t * Math.PI) ** 2 + 0.55;
				const x = X(i + t).toFixed(1);
				up.push(`${x} ${(at - swell).toFixed(1)}`);
				down.unshift(`${x} ${(at + swell).toFixed(1)}`);
			}
		});
		return `M${[...up, ...down].join('L')}Z`;
	}

	const bands = $derived(
		data.events.map(([from, to]) => {
			const half = (x1 - x0) / years / 2;
			const left = X(from - data.first) - half;
			const right = X(to - data.first) + half;
			return {
				left,
				width: right - left,
				middle: (left + right) / 2,
				name: from === to ? String(from) : words.threads.span(from, to),
				short: from === to ? String(from) : `${from}–${String(to).slice(2)}`
			};
		})
	);
	const ticks = $derived(
		(narrow ? [0, 2000 - data.first, years - 1] : [])
			.concat(
				narrow
					? []
					: [...Array.from({ length: 8 }, (_, k) => (k ? 1985 + k * 5 : data.first) - data.first)]
							.filter((i) => i < years - 3)
							.concat(years - 1)
			)
			.map((i) => ({
				x: X(i),
				year: data.first + i,
				text: i === years - 1 ? lastLabel(data) : String(data.first + i)
			}))
	);
	const counted = $derived(decades(data));

	// One year, read down every thread: how many reefs were at the level, and the strongest.
	function said(i: number): string[] {
		const strongest = [...data.reefs].sort((a, b) => b.years[i] - a.years[i]).slice(0, 3);
		return [
			words.read.count(yearSaid(data, i), data.reefs.filter((r) => r.years[i] >= DYING).length),
			...strongest.map((r) => words.read.strongest(r.short, r.years[i].toFixed(1)))
		];
	}
</script>

<section class="thr" aria-labelledby="pr-threads-h">
	<div class="head">
		<h2 id="pr-threads-h">{title(data)}</h2>
		<p class="lead">{words.threads.lead(countWords(data.events.length))}</p>
	</div>
	<div class="measure" bind:clientWidth={width}>
		<span class="edge" bind:clientWidth={edge}></span>
		<Reader
			label={words.read.threads}
			count={years}
			stand="free"
			place={(i) => ({ x: X(i) / width })}
			find={(f) =>
				Math.min(years - 1, Math.max(0, Math.floor(((f * width - x0) / (x1 - x0)) * years)))}
			say={said}
		>
			<svg
				{width}
				height={laid.height}
				role="img"
				aria-label={words.threads.alt(data.reefs.length, data.first, yearOf(data))}
			>
				{#each bands as band (band.name)}
					<rect x={band.left} y="62" width={band.width} height={laid.height - 96} />
					<text class="ca mid" x={band.middle} y={narrow && band.name.length > 4 ? 32 : 50}
						>{narrow ? band.short : band.name}</text
					>
				{/each}
				{#each laid.groups as group (group.key)}
					<text class="gp" x={edge} y={group.head + 4}>{group.name}</text>
					{#if narrow}
						{#each ticks as tick (tick.year)}
							<text
								class={['tk', tick.year === yearOf(data) ? 'end' : 'mid']}
								x={tick.year === yearOf(data) ? x1 : tick.x}
								y={group.head + 20}>{tick.text}</text
							>
						{/each}
					{/if}
					{#each group.rows as { reef, y }, n (reef.id)}
						<text
							class={['rn', { end: !narrow }]}
							x={narrow ? edge : x0 - 18}
							y={narrow ? y - 12 : y + 4}>{reef.short}</text
						>
						<linearGradient
							id="pr-t-{group.key}-{n}"
							gradientUnits="userSpaceOnUse"
							x1={X(0)}
							x2={X(years - 1)}
						>
							{#each reef.years as weeks, i (i)}
								<stop
									offset={(i / (years - 1)).toFixed(3)}
									stop-color={colour(weeks)}
									stop-opacity={weeks < 1 ? 0.62 : 1}
								/>
							{/each}
						</linearGradient>
						<path d={thread(reef, y)} fill="url(#pr-t-{group.key}-{n})" />
					{/each}
				{/each}
				{#each ticks as tick (tick.year)}
					<text
						class={['tk', tick.year === yearOf(data) ? 'end' : 'mid']}
						x={tick.year === yearOf(data) ? x1 : tick.x}
						y={laid.height - 8}>{tick.text}</text
					>
				{/each}
			</svg>
		</Reader>
	</div>
	<div class="vh">
		<table>
			<caption>{words.threads.table}</caption>
			<thead>
				<tr>
					<th>{words.threads.reef}</th>
					<th>{words.threads.times}</th>
					<th>{words.threads.most}</th>
					<th>{words.threads.year}</th>
					{#each data.reefs[0].years.keys() as i (i)}<th>{data.first + i}</th>{/each}
				</tr>
			</thead>
			<tbody>
				{#each laid.groups.flatMap((g) => g.rows) as { reef } (reef.id)}
					<tr>
						<td>{reef.name}</td>
						<td>{reef.years.filter((w) => w >= DYING).length}</td>
						<td>{record(data, reef).value.toFixed(1)}</td>
						<td>{record(data, reef).year}</td>
						{#each reef.years as weeks, i (i)}<td>{weeks.toFixed(1)}</td>{/each}
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	<div class="decades">
		{#each counted as decade, k (decade.first)}
			<p class={['count', { late: k === counted.length - 2, latest: k === counted.length - 1 }]}>
				<b>{decade.count}</b><small>{words.threads.span(decade.first, decade.last)}</small>
			</p>
		{/each}
		<p class="said">{words.threads.decades}</p>
	</div>
</section>

<style>
	.thr {
		padding-block: 44px 26px;
	}
	.head {
		padding-inline: var(--pf-edge);
	}
	h2 {
		margin: 0 0 8px;
		font-size: 2rem;
		font-weight: 300;
	}
	.lead {
		max-inline-size: 74ch;
		margin: 0 0 22px;
		color: var(--muted);
		line-height: 1.5;
	}
	.measure {
		overflow: hidden;
	}
	.edge {
		display: block;
		inline-size: var(--pf-edge);
		block-size: 0;
	}
	svg {
		display: block;
	}
	rect {
		fill: rgb(230 251 255 / 0.1);
	}
	.tk {
		fill: #d9eef6;
		font-size: 11.5px;
	}
	.ca {
		fill: #fff;
		font-size: 14px;
	}
	.gp {
		fill: #fff;
		font-size: 15px;
	}
	.rn {
		fill: #e4f3f9;
		font-size: 12.5px;
	}
	.mid {
		text-anchor: middle;
	}
	.end {
		text-anchor: end;
	}
	.decades {
		display: grid;
		grid-template-columns: repeat(4, 1fr) 1.7fr;
		align-items: center;
		margin: 26px var(--pf-edge) 0;
		padding-block-start: 18px;
		border-block-start: 1px solid rgb(170 215 235 / 0.2);
	}
	.decades p {
		margin: 0;
	}
	.count {
		display: grid;
		gap: 2px;
	}
	.count b {
		font-size: 2.4rem;
		font-weight: 300;
		line-height: 1;
	}
	.count small {
		color: var(--muted);
		font-size: 0.86rem;
	}
	.late b {
		color: #ffc3a4;
	}
	.latest b {
		color: #ff9390;
	}
	.said {
		color: var(--muted);
		font-size: 0.95rem;
		line-height: 1.45;
	}
	@media (max-width: 899px) {
		.decades {
			grid-template-columns: repeat(2, 1fr);
			gap: 18px;
		}
		.said {
			grid-column: 1 / -1;
		}
	}
</style>
