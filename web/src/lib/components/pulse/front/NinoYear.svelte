<!-- The year in five seas on one scale, and across the Pacific at the Equator. -->
<script lang="ts">
	import { front as words } from '#lib/strings/pulse-front.ts';
	import { dayOfYear, month, peruFirst, shortDay, signed, type PulseData } from './front.ts';

	let { data }: { data: PulseData } = $props();

	const SEAS = ['peru', 'nino34', 'carib', 'med', 'ocean'] as const;
	const VIEWS = ['seas', 'pacific'] as const;
	let view = $state<(typeof VIEWS)[number]>('seas');

	const underWay = $derived(data['el-nino']['under-way']);
	const first = $derived(peruFirst(data));
	const days = $derived(data.seas.days);
	// The months the rows and the streams below share: January to the last day held.
	const span = $derived(dayOfYear(days.at(-1)!) - 1);
	const x = $derived((day: string) => ((dayOfYear(day) - 1) / span) * 1000);
	const top = $derived(Math.max(6.3, ...SEAS.flatMap((s) => data.seas[s] as number[])));
	const y = $derived((v: number) => 70 - (v / top) * 66);
	const rows = $derived(
		SEAS.map((sea) => {
			const values = data.seas[sea] as number[];
			const line = values
				.map((v, k) => `${k ? 'L' : 'M'}${x(days[k]).toFixed(1)} ${y(v).toFixed(1)}`)
				.join('');
			const [name, note] = words.nino.seas[sea];
			const since =
				first && sea === 'peru'
					? `+2 °C: ${shortDay(first.peru)}`
					: first && sea === 'nino34'
						? `${note}, +2 °C: ${shortDay(first.equator)}`
						: underWay || sea !== 'nino34'
							? note
							: words.nino.seas.nino34[1];
			return { sea, name, note: since, values, line, last: values.at(-1)! };
		})
	);
	const months = $derived(
		Array.from({ length: 12 }, (_, m) => {
			const day = `${days[0].slice(0, 4)}-${String(m + 1).padStart(2, '0')}-01`;
			return { m, at: x(day) };
		}).filter((one) => one.at <= 1000)
	);

	// Across the Pacific: the coarse grid coloured here, with a fine line at each degree.
	const SCALE: [number, number[]][] = [
		[-3, [38, 92, 150]],
		[-1.5, [30, 74, 112]],
		[-0.4, [18, 42, 62]],
		[0.4, [24, 34, 44]],
		[1.2, [120, 88, 56]],
		[2, [206, 146, 78]],
		[3, [221, 104, 60]],
		[4, [198, 58, 62]],
		[5.5, [140, 30, 74]]
	];
	function colour(v: number): number[] {
		let i = 1;
		while (i < SCALE.length - 1 && SCALE[i][0] < v) i++;
		const [a, A] = SCALE[i - 1];
		const [b, B] = SCALE[i];
		const f = Math.max(0, Math.min(1, (v - a) / (b - a)));
		return A.map((c, n) => c + (B[n] - c) * f);
	}

	let canvas = $state<HTMLCanvasElement>();
	const W = 1160;
	const HIGH = 410;

	$effect(() => {
		if (!canvas) return;
		const { columns, values, days } = data.pacific;
		const rows = days.length;
		const paint = canvas.getContext('2d')!;
		const image = paint.createImageData(W, HIGH);
		const level = new Int8Array(W * HIGH);
		for (let py = 0; py < HIGH; py++) {
			const gy = (py / (HIGH - 1)) * (rows - 1);
			const r = Math.min(rows - 2, Math.floor(gy));
			const fy = gy - r;
			for (let px = 0; px < W; px++) {
				const gx = (px / (W - 1)) * (columns - 1);
				const c = Math.min(columns - 2, Math.floor(gx));
				const fx = gx - c;
				const four = [
					[values[r * columns + c], (1 - fx) * (1 - fy)],
					[values[r * columns + c + 1], fx * (1 - fy)],
					[values[(r + 1) * columns + c], (1 - fx) * fy],
					[values[(r + 1) * columns + c + 1], fx * fy]
				] as [number | null, number][];
				let total = 0;
				let weight = 0;
				for (const [v, w] of four) {
					if (v !== null) {
						total += (v / 10) * w;
						weight += w;
					}
				}
				const at = (py * W + px) * 4;
				const v = weight > 0.5 ? total / weight : null;
				level[py * W + px] = v === null ? 0 : Math.max(0, Math.min(5, Math.floor(v)));
				const rgb = v === null ? [9, 18, 28] : colour(v);
				image.data.set([rgb[0], rgb[1], rgb[2], 255], at);
				const edge =
					v !== null &&
					((px && level[py * W + px - 1] !== level[py * W + px]) ||
						(py && level[(py - 1) * W + px] !== level[py * W + px]));
				if (edge) image.data.set([rgb[0] + 55, rgb[1] + 50, rgb[2] + 40, 255], at);
			}
		}
		paint.putImageData(image, 0, 0);
	});

	const place = (lon: number) =>
		((lon - data.pacific.west) / (data.pacific.east - data.pacific.west)) * 100;
	const lastRow = $derived(
		data.pacific.values.slice(-data.pacific.columns).filter((v) => v !== null) as number[]
	);
	const warmest = $derived(signed(Math.max(...lastRow) / 10));

	function key(event: KeyboardEvent, k: number) {
		const to = { ArrowRight: 1 - k, ArrowLeft: 1 - k, Home: 0, End: 1 }[event.key];
		if (to === undefined) return;
		event.preventDefault();
		view = VIEWS[to];
		(event.currentTarget as HTMLElement).parentElement!.querySelectorAll('button')[to].focus();
	}
</script>

<section class="pf-nino" aria-labelledby="pf-nino-h">
	<h2 id="pf-nino-h">{underWay ? words.nino.title : words.nino.titleNot}</h2>
	<div class="pf-tabs" role="tablist" aria-label={words.nino.views.name}>
		{#each VIEWS as one, k (one)}
			<button
				type="button"
				role="tab"
				id="pf-nino-{one}"
				aria-selected={view === one}
				aria-controls="pf-nino-panel"
				tabindex={view === one ? 0 : -1}
				onclick={() => (view = one)}
				onkeydown={(event) => key(event, k)}
			>
				{words.nino.views[one]}
			</button>
		{/each}
	</div>
	<div id="pf-nino-panel" role="tabpanel" aria-labelledby="pf-nino-{view}">
		{#if view === 'seas'}
			<p class="lead">
				{words.nino.lead}
				{first ? words.nino.first(shortDay(first.peru), shortDay(first.equator)) : ''}
				{words.nino.below}
			</p>
			<div class="rows">
				{#each rows as row (row.sea)}
					<div class="row">
						<p>
							<span>{row.name}</span><small>{row.note}</small><b>{signed(row.last)} °C</b>
						</p>
						<svg viewBox="0 0 1000 80" preserveAspectRatio="none" aria-hidden="true">
							<defs>
								<linearGradient
									id="pf-heat-{row.sea}"
									gradientUnits="userSpaceOnUse"
									x1="0"
									x2="0"
									y1={y(top)}
									y2={y(0)}
								>
									<stop stop-color="#a02a4a" />
									<stop offset=".45" stop-color="#d2553f" />
									<stop offset=".8" stop-color="#dd9a55" stop-opacity=".8" />
									<stop offset="1" stop-color="#dd9a55" stop-opacity=".25" />
								</linearGradient>
							</defs>
							{#each months as one (one.m)}<path class="month" d="M{one.at} 0V80" />{/each}
							<path class="base" d="M0 {y(0)}H1000" />
							<path
								fill="url(#pf-heat-{row.sea})"
								d="M0 {y(0)}{row.line.replace('M', 'L')}L1000 {y(0)}Z"
							/>
							<path class="line" d={row.line} />
						</svg>
					</div>
				{/each}
			</div>
			<div class="vh">
				<table>
					<caption>{words.nino.lead}</caption>
					<thead>
						<tr>
							<th scope="col">{words.nino.day}</th>
							{#each rows as row (row.sea)}<th scope="col">{row.name}</th>{/each}
						</tr>
					</thead>
					<tbody>
						{#each days as day, k (day)}
							{#if k % 7 === 0 || k === days.length - 1}
								<tr>
									<th scope="row">{shortDay(day)}</th>
									{#each rows as row (row.sea)}<td>{signed(row.values[k])} °C</td>{/each}
								</tr>
							{/if}
						{/each}
					</tbody>
				</table>
			</div>
		{:else}
			<p class="lead">{words.nino.pacific}</p>
			<div
				class="across"
				role="img"
				aria-label={words.nino.pacificAlt(
					shortDay(data.pacific.days[0]),
					shortDay(data.pacific.days.at(-1)!),
					warmest
				)}
			>
				<canvas bind:this={canvas} width={W} height={HIGH}></canvas>
				{#each months as one (one.m)}
					{#if one.m % 2 === 0}
						<span
							style:top="{((dayOfYear(
								`${days[0].slice(0, 4)}-${String(one.m + 1).padStart(2, '0')}-01`
							) -
								1) /
								span) *
								100}%">{month(one.m, 'long')}</span
						>
					{/if}
				{/each}
			</div>
			<div class="places" aria-hidden="true">
				{#each [140, 180, 270] as lon, i (lon)}
					<span class={['at', { thin: i === 1 }]} style:left="{place(lon)}%"
						>{words.nino.places[i]}</span
					>
				{/each}
				<span class="end">{words.nino.places[3]}</span>
			</div>
			<p class="scale">
				<span>{words.nino.cooler}</span><i></i><span>{words.usual}</span><i class="w"></i><span
					>{words.nino.warmer('5')}</span
				>
			</p>
		{/if}
	</div>
</section>

<style>
	h2 {
		margin: 0 0 4px;
		font-size: 2rem;
		font-weight: 300;
	}
	.lead {
		max-inline-size: 70ch;
		margin: 14px 0;
		color: var(--muted);
	}
	.row {
		position: relative;
		border-block-end: 1px solid transparent;
	}
	.row p {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 4px 10px;
		margin: 0;
		padding-block-start: 8px;
		font-size: 0.92rem;
	}
	.row small {
		color: var(--muted);
		font-size: 0.78rem;
	}
	.row b {
		margin-inline-start: auto;
		font-size: 1.2rem;
		font-weight: 300;
	}
	svg {
		display: block;
		inline-size: 100%;
		block-size: 64px;
		overflow: visible;
	}
	path {
		vector-effect: non-scaling-stroke;
	}
	.month {
		stroke: rgb(207 230 239 / 0.08);
	}
	.base {
		stroke: rgb(207 230 239 / 0.22);
	}
	.line {
		fill: none;
		stroke: #ffd9a8;
		stroke-width: 1.5;
	}
	.across {
		position: relative;
	}
	canvas {
		display: block;
		inline-size: 100%;
		block-size: 410px;
	}
	.across span {
		position: absolute;
		left: 10px;
		padding-block-start: 4px;
		font-size: 0.72rem;
		color: #e3edf1;
		text-shadow: 0 0 4px #06131f;
	}
	.places {
		position: relative;
		block-size: 22px;
		font-size: 0.72rem;
		color: var(--muted);
	}
	.places span {
		position: absolute;
		inset-block-start: 4px;
		white-space: nowrap;
	}
	.places .at {
		transform: translateX(-50%);
	}
	.places .end {
		right: 0;
	}
	.scale {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 10px;
		margin: 8px 0 0;
		color: var(--muted);
		font-size: 0.82rem;
	}
	.scale i {
		inline-size: 60px;
		block-size: 6px;
		border-radius: 3px;
		background: linear-gradient(90deg, #265c96, #18222c);
	}
	.scale i.w {
		inline-size: 120px;
		background: linear-gradient(90deg, #18222c, #ce924e, #dd683c, #c63a3e, #8c1e4a);
	}
	@media (max-width: 599px) {
		.places .thin {
			display: none;
		}
		.places .at:first-child {
			transform: none;
			left: 0 !important;
		}
	}
</style>
