<!-- Six seas through the year: white the ice that was there, violet what was missing to the usual
for that day. -->
<script lang="ts">
	import { ice as words } from '#lib/strings/pulse-ice.ts';
	import Reader from '../chart/Reader.svelte';
	import { nearestIndex } from '../chart/read.ts';
	import { late, longDay, month, shortDay } from '../front/front.ts';
	import type { EvidenceRecord } from '#lib/api.ts';
	import { linePath } from './draw.ts';
	import { EDGE, MISSING } from './missing.ts';
	import { anyMissing, POLES, shareOfUsual, type IceData, type SeaYear } from './ice.ts';

	let {
		data,
		evidence,
		now,
		onward = []
	}: {
		data: IceData;
		evidence: EvidenceRecord | null;
		now: number;
		onward?: { kind: 'article' | 'story'; href: string; title: string }[];
	} = $props();

	let width = $state(1160);
	const narrow = $derived(width <= 600);
	const RH = $derived(narrow ? 120 : 104);
	const seas = $derived(POLES.flatMap((pole) => Object.entries(data.poles[pole].seas)));
	const x = $derived((day: number) => (day / 364) * width);
	// The months that begin within the twelve drawn, each at its place.
	const months = $derived.by(() => {
		const first = Date.parse(seas[0][1].first);
		const at = new Date(first);
		return Array.from({ length: 12 }, (_, i) => {
			const begins = Date.UTC(at.getUTCFullYear(), at.getUTCMonth() + i + 1, 1);
			return { of: new Date(begins).getUTCMonth(), day: (begins - first) / 86_400_000 };
		}).filter((one) => one.day <= 364);
	});

	const areas = $derived((sea: SeaYear, k: number) => {
		const floor = (k + 1) * RH;
		const top = Math.max(sea['largest-usual'], ...sea.now) || 1;
		const y = (v: number) => floor - (v / top) * 66;
		const usual = sea.days.map((d, i): [number, number] => [x(d), y(sea.usual[i])]);
		const held = sea.days.map((d, i): [number, number] => [x(d), y(sea.now[i])]);
		const either = sea.days.map((d, i): [number, number] => [
			x(d),
			y(Math.max(sea.now[i], sea.usual[i]))
		]);
		const close = (points: [number, number][]) =>
			`M${x(sea.days[0])} ${floor}L${linePath(points).slice(1)}L${points.at(-1)![0]} ${floor}Z`;
		return { floor, either: close(either), held: close(held), usual: linePath(usual) };
	});
	const rows = $derived(seas.map(([key, sea], k) => ({ key, sea, drawn: areas(sea, k) })));
	const percent = (sea: SeaYear) => {
		const share = shareOfUsual(sea);
		return share === null ? words.where.noUsual : `${Math.round(share * 100)}%`;
	};
	const height = $derived(seas.length * RH + 28);

	// One day, read in all six.
	function said(i: number): string[] {
		const [, first] = seas[0];
		const day = new Date(Date.parse(first.first) + first.days[i] * 86_400_000);
		return [
			`${longDay(day.toISOString().slice(0, 10))}, ${words.read.seasUnit}`,
			...seas.map(([key, sea]) =>
				words.read.sea(words.seas[key].name, sea.now[i].toFixed(2), sea.usual[i].toFixed(2))
			)
		];
	}
</script>

<section
	class="pi-wrap"
	aria-labelledby="pi-where-h"
	style:--ice-missing={MISSING.hex}
	style:--ice-edge={EDGE}
>
	<h2 id="pi-where-h">{anyMissing(data) ? words.where.title : words.where.titlePlain}</h2>
	<p class="lead">{words.where.lead(longDay(data.shown), shortDay(data.shown))}</p>
	<Reader
		label={words.read.seas}
		count={seas[0][1].days.length}
		page={6}
		place={(i) => ({ x: seas[0][1].days[i] / 364 })}
		find={(f) => nearestIndex(seas[0][1].days, f * 364)}
		say={said}
		stand="free"
	>
		<div bind:clientWidth={width}>
			<svg {width} {height} aria-hidden="true">
				<defs>
					<linearGradient id="pi-ice" x2="0" y2="1">
						<stop stop-color="#eef7fb" />
						<stop offset="1" stop-color="#a9c9d9" />
					</linearGradient>
				</defs>
				{#each months as one, i (one.of)}
					<path class="month" d="M{x(one.day)} 0V{height - 24}" />
					<!-- A name with no room before the edge is left out. -->
					{#if (width > 600 || i % 3 === 0) && x(one.day) < width - 28}
						<text class="tk" x={x(one.day) + 2} y={height - 4}>{month(one.of)}</text>
					{/if}
				{/each}
				{#each rows as { key, sea, drawn } (key)}
					<path class="missing" d={drawn.either} />
					<path d={drawn.held} fill="url(#pi-ice)" />
					<path class="usual" d={drawn.usual} />
					<path class="floor" d="M0 {drawn.floor}H{width}" />
					<text class="name" x="0" y={drawn.floor - (narrow ? 92 : 76)}>
						{words.seas[key].name}{#if !narrow}<tspan class="tk" dx="10"
								>{words.seas[key].where}</tspan
							>{/if}
					</text>
					{#if narrow && words.seas[key].where}
						<text class="tk" x="0" y={drawn.floor - 76}>{words.seas[key].where}</text>
					{/if}
					<text class="share" x={width} y={drawn.floor - (narrow ? 92 : 76)}>{percent(sea)}</text>
				{/each}
			</svg>
		</div>
	</Reader>
	<div class="vh">
		<table>
			<caption>{words.where.lead(longDay(data.shown), shortDay(data.shown))}</caption>
			<thead>
				<tr><th></th><th>{words.where.now}</th><th>{words.where.usual}</th></tr>
			</thead>
			<tbody>
				{#each seas as [key, sea] (key)}
					<tr>
						<th>{words.seas[key].name}</th>
						<td>{sea.now.at(-1)!.toFixed(2)}</td>
						<td>{sea.usual.at(-1)!.toFixed(2)}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	{#if onward.length}
		<p class="onward">
			{#each onward as link (link.href)}
				<a href={link.href}>{words.onward[link.kind]}: {link.title} →</a>
			{/each}
		</p>
	{/if}
	<p class="source">
		{words.where.foot(...data.baseline)}
		{words.strip.basis(longDay(data.shown), shortDay(data.shown), ...data.baseline)}
		{words.strip.counted}
		{#if now > 0 && late(data.shown, now)}{words.where.late(longDay(data.shown))}{/if}
	</p>
	{#if evidence}
		<p class="source">
			<a href="https://doi.org/{evidence.dataset_doi}">{evidence.credit_text}</a>
		</p>
	{/if}
</section>

<style>
	.pi-wrap {
		max-width: 1160px;
		margin-inline: auto;
		padding: 40px var(--gutter) 0;
		box-sizing: content-box;
	}
	h2 {
		margin: 0 0 8px;
		font-size: 2rem;
		font-weight: 300;
	}
	.lead {
		max-width: 74ch;
		margin: 0 0 22px;
		color: var(--muted);
		line-height: 1.5;
	}
	svg {
		display: block;
		overflow: visible;
	}
	.month {
		stroke: rgb(207 230 239 / 0.08);
	}
	.missing {
		fill: var(--ice-missing);
		fill-opacity: 0.82;
	}
	.usual {
		fill: none;
		stroke: var(--ice-edge);
		stroke-width: 1.1;
	}
	.floor {
		stroke: rgb(207 230 239 / 0.25);
	}
	.tk {
		fill: #b9ced8;
		font-size: 11.5px;
	}
	.name {
		fill: #fff;
		font-size: 14px;
	}
	.share {
		fill: #fff;
		font-size: 20px;
		font-weight: 300;
		text-anchor: end;
	}
	.source {
		margin: 16px 0 0;
		color: #8fa6b2;
		font-size: 0.8rem;
		overflow-wrap: anywhere;
	}
	.source + .source {
		margin-block-start: 6px;
	}
	/* 44px to press, the line standing where it did. */
	.source a {
		display: inline-block;
		margin-block: -13px;
		padding-block: 13px;
		color: inherit;
	}
	.source a:hover {
		color: var(--accent);
	}
	.onward {
		display: flex;
		flex-wrap: wrap;
		gap: 0 28px;
		margin: 14px 0 0;
	}
	.onward a {
		display: inline-flex;
		align-items: center;
		min-block-size: 44px;
	}
</style>
