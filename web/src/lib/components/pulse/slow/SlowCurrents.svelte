<!-- Four slow currents on one axis of years, and the heat of each year as a stripe. A filled
area stands on zero: the first year's heat, and the first year's level. -->
<script lang="ts">
	import { slow as words } from '#lib/strings/pulse-slow.ts';
	import { colourOf } from './paint.ts';
	import { acidOf, heatOf, riseOf, type AcidData, type HeatData, type SeaData } from './records.ts';

	let { heat, sea, acid }: { heat: HeatData | null; sea: SeaData | null; acid: AcidData | null } =
		$props();

	const c = words.currents;
	let wide = $state(0);
	const W = $derived(Math.max(320, wide || 1440));
	const narrow = $derived(W < 700);
	// The page's own edge is outside the picture, so that one left edge runs down the page.
	const edge = 0;
	const ROW = 168;

	const FIRST = 1955;
	const end = $derived(
		Math.max(
			2025,
			heat?.['upper-700'].at(-1)?.[0] ?? 0,
			sea?.years.at(-1)?.[0] ?? 0,
			Math.floor(acid?.line[1][0] ?? 0)
		) + 1
	);
	const x = $derived((t: number) => edge + ((t - FIRST) / (end - FIRST)) * (W - 2 * edge));

	const smooth = (p: number[][]) =>
		p.reduce((s, [a, b], i) => {
			if (!i) return `M${a.toFixed(1)} ${b.toFixed(1)}`;
			const [u, v] = p[i - 1];
			const m = ((u + a) / 2).toFixed(1);
			return `${s}C${m} ${v.toFixed(1)} ${m} ${b.toFixed(1)} ${a.toFixed(1)} ${b.toFixed(1)}`;
		}, '');

	/** A filled series against its first value, which is the row's zero. */
	function filled(rows: [number, number][], scale: number) {
		const zero = 150;
		const points = rows.map(([t, v]) => [x(t + 0.5), zero - (v - rows[0][1]) * scale]);
		const line = smooth(points);
		return {
			zero,
			line,
			area: `${line}L${points.at(-1)![0].toFixed(1)} ${zero}L${points[0][0].toFixed(1)} ${zero}Z`,
			end: points.at(-1)!,
			start: points[0][0]
		};
	}

	const heatRow = $derived.by(() => {
		if (!heat) return null;
		const rows = heat['upper-700'];
		const span = Math.max(...rows.map((r) => r[1] - rows[0][1]), 1);
		return { ...heatOf(rows), ...filled(rows, 86 / span) };
	});
	const seaRow = $derived.by(() => {
		if (!sea) return null;
		const span = Math.max(...sea.years.map((r) => r[1] - sea.years[0][1]), 1);
		return { ...riseOf(sea), ...filled(sea.years, 86 / span) };
	});
	const acidRow = $derived.by(() => {
		if (!acid) return null;
		const values = acid.voyages.map((v) => v[1]);
		const [low, high] = [Math.min(...values), Math.max(...values)];
		const y = (v: number) => 74 + ((high - v) / (high - low)) * 80;
		return {
			...acidOf(acid),
			dots: acid.voyages.map(([t, v]) => [x(t), y(v)]),
			line: acid.line.map(([t, v]) => [x(t), y(v)])
		};
	});

	const rows = $derived(
		[heatRow && 'heat', seaRow && 'sea', acidRow && 'acid', 'oxygen'].filter(Boolean) as string[]
	);
	const tall = $derived(rows.length * ROW + 34);
	const at = $derived((key: string) => rows.indexOf(key) * ROW);
	const years = $derived(
		Array.from({ length: 8 }, (_, i) => 1960 + i * 10).filter(
			(t) => t < end && (!narrow || t % 20 === 0)
		)
	);

	// The drawing in words, with its numbers.
	const spoken = $derived(
		[
			heatRow && `${c.heat}: ${c.ofAll(heatRow.count, heatRow.more.toString(), heatRow.first)}.`,
			seaRow &&
				`${c.sea}: ${c.rise(`+${seaRow.cm.toFixed(1)}`)}, ${c.span(seaRow.first, seaRow.last)}.`,
			acidRow &&
				`${c.acid}: pH ${c.ph(acidRow.first, acidRow.last)}, ${c.voyages(acidRow.voyages)}.`,
			`${c.oxygen}: ${c.oxygenLess}, ${c.noLine}.`
		].filter(Boolean) as string[]
	);

	const STRIPES = {
		stops: [0, 0.25, 0.5, 0.75, 1],
		colours: [
			[22, 64, 120],
			[70, 150, 200],
			[190, 226, 236],
			[255, 206, 140],
			[240, 138, 74]
		] as [number, number, number][]
	};
	const stripes = $derived.by(() => {
		if (!heat) return [];
		const values = heat['upper-700'].map((r) => r[1]);
		const [low, high] = [Math.min(...values), Math.max(...values)];
		return heat['upper-700'].map(([year, v]) => ({
			year,
			more: Math.round((v - values[0]) * 10),
			colour: `rgb(${colourOf(STRIPES, (v - low) / (high - low || 1))
				.map(Math.round)
				.join(' ')})`
		}));
	});
</script>

<section class="currents" aria-labelledby="ps-currents">
	<div class="head">
		<h2 id="ps-currents">{c.title}</h2>
		<p>{c.lead}</p>
	</div>
	<div class="picture">
		<div bind:clientWidth={wide}>
			<svg viewBox="0 0 {W} {tall}" height={tall} role="img" aria-label={c.alt(spoken)}>
				<defs>
					<linearGradient id="ps-heat" x2="1">
						<stop stop-color="#3f8fc4" stop-opacity=".25" /><stop
							offset="1"
							stop-color="#ffb964"
							stop-opacity=".62"
						/>
					</linearGradient>
					<linearGradient id="ps-sea" x2="1">
						<stop stop-color="#2f7fb8" stop-opacity=".25" /><stop
							offset="1"
							stop-color="#8fe3ff"
							stop-opacity=".62"
						/>
					</linearGradient>
				</defs>
				{#each years as year (year)}
					<path class="year" d="M{x(year)} 20V{tall - 26}" />
					<text class="small" x={x(year)} y={tall - 6} text-anchor="middle">{year}</text>
				{/each}
				{#snippet title(name: string, sub: string, value: string, under: string)}
					<text class="name" x={edge} y="34">{name}</text>
					<text class="value" x={W - edge} y="34" text-anchor="end">{value}</text>
					{#if !narrow}
						<text class="small" x={edge} y="55">{sub}</text>
						<text class="small" x={W - edge} y="55" text-anchor="end">{under}</text>
					{/if}
				{/snippet}
				{#if heatRow}
					<g transform="translate(0 {at('heat')})">
						{@render title(
							c.heat,
							c.heatIn(heatRow.first),
							heatRow.most === heatRow.last ? c.most(heatRow.last) : c.mostWas(heatRow.most),
							heatRow.most === heatRow.last
								? c.ofAll(heatRow.count, heatRow.more.toString(), heatRow.first)
								: c.last(heatRow.more.toString(), heatRow.last, heatRow.first)
						)}
						<path d={heatRow.area} fill="url(#ps-heat)" />
						<path class="zero" d="M{heatRow.start} {heatRow.zero}H{heatRow.end[0]}" />
						<path class="line" d={heatRow.line} stroke="#ffd9a6" />
						<circle cx={heatRow.end[0]} cy={heatRow.end[1]} r="4" />
					</g>
				{/if}
				{#if seaRow}
					<g transform="translate(0 {at('sea')})">
						{@render title(
							c.sea,
							c.seaSince(seaRow.first),
							c.rise(`+${seaRow.cm.toFixed(1)}`),
							c.span(seaRow.first, seaRow.last)
						)}
						<path d={seaRow.area} fill="url(#ps-sea)" />
						<path class="zero" d="M{seaRow.start} {seaRow.zero}H{seaRow.end[0]}" />
						<path class="line" d={seaRow.line} stroke="#c9f1ff" />
						<circle cx={seaRow.end[0]} cy={seaRow.end[1]} r="4" />
					</g>
				{/if}
				{#if acidRow}
					<g transform="translate(0 {at('acid')})">
						{@render title(
							c.acid,
							c.acidSince(acidRow.since),
							c.ph(acidRow.first, acidRow.last),
							c.voyages(acidRow.voyages)
						)}
						{#each acidRow.dots as [cx, cy], i (i)}<circle
								class="voyage"
								{cx}
								{cy}
								r="2.1"
							/>{/each}
						<path class="line" d="M{acidRow.line[0]}L{acidRow.line[1]}" stroke="#eafff4" />
						<circle cx={acidRow.line[1][0]} cy={acidRow.line[1][1]} r="4" />
					</g>
				{/if}
				<g transform="translate(0 {at('oxygen')})">
					{@render title(c.oxygen, c.oxygenSince, c.oxygenLess, c.noLine)}
					<path class="dotted" d="M{x(1957)} 92C{x(1985)} 96 {x(1995)} 126 {x(2017)} 132" />
					<circle cx={x(1957)} cy="92" r="4" />
					<circle cx={x(2017)} cy="132" r="4" />
					{#if !narrow}<text class="small" x={x(1986)} y="154" text-anchor="middle">{c.ends}</text
						>{/if}
				</g>
			</svg>
		</div>
	</div>

	<!-- On a narrow screen the lines of words stand under the picture. -->
	<ul class="told">
		{#if heatRow}<li>
				<b>{c.heat}</b>
				{c.heatIn(heatRow.first)}; {heatRow.most === heatRow.last
					? c.ofAll(heatRow.count, heatRow.more.toString(), heatRow.first)
					: c.last(heatRow.more.toString(), heatRow.last, heatRow.first)}.
			</li>{/if}
		{#if seaRow}<li>
				<b>{c.sea}</b>
				{c.seaSince(seaRow.first)}; {c.span(seaRow.first, seaRow.last)}.
			</li>{/if}
		{#if acidRow}<li>
				<b>{c.acid}</b>
				{c.acidSince(acidRow.since)}; {c.voyages(acidRow.voyages)}.
			</li>{/if}
		<li><b>{c.oxygen}</b> {c.oxygenSince}: {c.noLine}; {c.ends}.</li>
	</ul>

	{#if stripes.length}
		<div class="stripes" aria-hidden="true">
			{#each stripes as s (s.year)}<i style:background={s.colour}></i>{/each}
		</div>
		<p class="under">
			<span>{stripes[0].year}</span><span>{c.stripes}</span><span>{stripes.at(-1)!.year}</span>
		</p>
		<div class="vh">
			<table>
				<caption>{c.stripes}</caption>
				<thead><tr><th>{c.year}</th><th>{c.heatValue(stripes[0].year)}</th></tr></thead>
				<tbody>
					{#each stripes as s (s.year)}<tr><td>{s.year}</td><td>{s.more}</td></tr>{/each}
				</tbody>
			</table>
		</div>
	{/if}
</section>

<style>
	.currents {
		padding-block: 48px 0;
		color: #fff;
	}
	.head {
		padding: 0 var(--pf-edge) 18px;
	}
	h2 {
		margin: 0 0 8px;
		font-size: 2rem;
		font-weight: 300;
	}
	.head p {
		max-inline-size: 74ch;
		margin: 0;
		color: #cfe3ee;
	}
	.picture {
		padding-inline: var(--pf-edge);
	}
	svg {
		overflow: visible;
		display: block;
		inline-size: 100%;
	}
	/* Words stand clear of the lines of the years. */
	text {
		fill: #fff;
		paint-order: stroke;
		stroke: #083760;
		stroke-width: 4px;
	}
	.name {
		font-size: 19px;
		font-weight: 300;
	}
	.value {
		font-size: 20px;
		font-weight: 300;
	}
	.small {
		fill: #dcecf5;
		font-size: 11.5px;
	}
	.year {
		stroke: rgb(230 247 255 / 0.08);
	}
	.zero {
		stroke: rgb(230 247 255 / 0.4);
	}
	.line {
		fill: none;
		stroke-width: 2;
	}
	.dotted {
		fill: none;
		stroke: #c7bdf5;
		stroke-width: 1.6;
		stroke-dasharray: 3 7;
	}
	circle {
		fill: #fff;
	}
	.voyage {
		fill: #b9f0d6;
		fill-opacity: 0.62;
	}
	.told {
		display: none;
	}
	.stripes {
		display: flex;
		block-size: 22px;
		margin-block-start: 18px;
	}
	.stripes i {
		flex: 1;
	}
	.under {
		display: flex;
		justify-content: space-between;
		gap: 12px;
		margin: 8px 0 0;
		padding-inline: var(--pf-edge);
		color: #cfe3ee;
		font-size: 0.84rem;
		text-align: center;
	}
	@media (max-width: 699px) {
		.told {
			display: grid;
			gap: 8px;
			margin: 0;
			padding: 12px var(--pf-edge) 0;
			list-style: none;
			color: #cfe3ee;
			font-size: 0.86rem;
		}
		.told b {
			color: #fff;
			font-weight: 500;
		}
	}
</style>
