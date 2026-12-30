<!-- Six seas through the year: white the ice that was there, orange what was missing to the usual
for that day. -->
<script lang="ts">
	import { ice as words } from '#lib/strings/pulse-ice.ts';
	import { late, longDay, month, shortDay } from '../front/front.ts';
	import type { EvidenceRecord } from '#lib/api.ts';
	import { linePath } from './draw.ts';
	import { anyMissing, POLES, shareOfUsual, type IceData, type SeaYear } from './ice.ts';

	let { data, evidence, now }: { data: IceData; evidence: EvidenceRecord | null; now: number } =
		$props();

	let width = $state(1160);
	const RH = 104;
	const year = $derived(Number(data.shown.slice(0, 4)));
	const seas = $derived(POLES.flatMap((pole) => Object.entries(data.poles[pole].seas)));
	const x = $derived((day: number) => ((day - 1) / 365) * width);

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
			`M${x(1)} ${floor}L${linePath(points).slice(1)}L${points.at(-1)![0]} ${floor}Z`;
		return { floor, either: close(either), held: close(held), usual: linePath(usual) };
	});
	const rows = $derived(seas.map(([key, sea], k) => ({ key, sea, drawn: areas(sea, k) })));
	const percent = (sea: SeaYear) => {
		const share = shareOfUsual(sea);
		return share === null ? words.where.noUsual : `${Math.round(share * 100)}%`;
	};
	const height = $derived(seas.length * RH + 28);
</script>

<section class="pi-wrap" aria-labelledby="pi-where-h">
	<h2 id="pi-where-h">{anyMissing(data) ? words.where.title : words.where.titlePlain}</h2>
	<p class="lead">{words.where.lead(year, shortDay(data.shown))}</p>
	<div bind:clientWidth={width}>
		<svg {width} {height} aria-hidden="true">
			<defs>
				<linearGradient id="pi-ice" x2="0" y2="1">
					<stop stop-color="#eef7fb" />
					<stop offset="1" stop-color="#a9c9d9" />
				</linearGradient>
			</defs>
			{#each Array.from({ length: 12 }, (_, i) => i) as i (i)}
				<path class="month" d="M{(i * 30.5 * width) / 365} 0V{height - 24}" />
				{#if width > 600 || i % 3 === 0}
					<text class="tk" x={(i * 30.5 * width) / 365 + 2} y={height - 4}>{month(i)}</text>
				{/if}
			{/each}
			{#each rows as { key, sea, drawn } (key)}
				<path class="missing" d={drawn.either} />
				<path d={drawn.held} fill="url(#pi-ice)" />
				<path class="usual" d={drawn.usual} />
				<path class="floor" d="M0 {drawn.floor}H{width}" />
				<text class="name" x="0" y={drawn.floor - 76}>
					{words.seas[key].name}{#if width > 600}<tspan class="tk" dx="10"
							>{words.seas[key].where}</tspan
						>{/if}
				</text>
				<text class="share" x={width} y={drawn.floor - 76}>{percent(sea)}</text>
			{/each}
		</svg>
	</div>
	<div class="vh">
		<table>
			<caption>{words.where.lead(year, shortDay(data.shown))}</caption>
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
	<p class="source">
		{words.where.foot(...data.baseline)}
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
		fill: rgb(240 138 52 / 0.82);
	}
	.usual {
		fill: none;
		stroke: #ffcf94;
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
	.source a {
		color: inherit;
	}
</style>
