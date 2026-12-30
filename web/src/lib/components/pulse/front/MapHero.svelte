<!-- The day's heatwaves in their true shapes over the sea floor, with the frame's degrees, the
headline, the largest two named where they are, and the display. -->
<script lang="ts">
	import { imageAttrs } from '#lib/pictures.ts';
	import { front as words } from '#lib/strings/pulse-front.ts';
	import Display from './Display.svelte';
	import { capital, longDay, million, shareWords, type PulseData } from './front.ts';

	let {
		data,
		grid,
		relief,
		still,
		failed
	}: {
		data: PulseData | null;
		grid: Uint8Array | null;
		relief: string | null;
		still: { src: string; alt: string } | null;
		failed: boolean;
	} = $props();

	// The frame: the relief picture's own box, round the globe from 75 degrees east.
	const WEST = 75;
	const NORTH = 78;
	const SOUTH = -72;
	const W = 1440;
	const H = (NORTH - SOUTH) * 4;
	const x = (lon: number) => ((lon - WEST + 720) % 360) * 4;
	const y = (lat: number) => (NORTH - lat) * 4;
	const degrees = (lon: number) =>
		lon === 0 || lon === 180 ? `${lon}°` : lon > 180 ? `${360 - lon}° W` : `${lon}° E`;

	const headline = $derived(
		data ? words.headline(shareWords(data.share.all)) : (still?.alt ?? words.without)
	);

	let canvas = $state<HTMLCanvasElement>();

	const RGBA = [
		[222, 170, 88, 145],
		[231, 112, 52, 205],
		[205, 48, 52, 230],
		[142, 22, 74, 242]
	];

	// Drawn at twice the grid: each class's share between the four cells about a point, kept where
	// it passes a half, so that the shapes' edges run smooth and stay sharp.
	$effect(() => {
		if (!canvas || !data || !grid) return;
		const { columns, rows } = data.map;
		const paint = canvas.getContext('2d')!;
		const image = paint.createImageData(columns * 2, rows * 2);
		for (let py = 0; py < rows * 2; py++) {
			const gy = Math.max(0, Math.min(rows - 1.001, (py + 0.5) / 2 - 0.5));
			const r = Math.floor(gy);
			const fy = gy - r;
			for (let px = 0; px < columns * 2; px++) {
				const gx = ((px + 0.5) / 2 - 0.5 + columns) % columns;
				const c = Math.floor(gx);
				const fx = gx - c;
				const next = (c + 1) % columns;
				const a = grid[r * columns + c];
				const b = grid[r * columns + next];
				const d = grid[(r + 1) * columns + c];
				const e = grid[(r + 1) * columns + next];
				if (!(a | b | d | e)) continue;
				for (let k = 4; k >= 1; k--) {
					const share =
						(a >= k ? (1 - fx) * (1 - fy) : 0) +
						(b >= k ? fx * (1 - fy) : 0) +
						(d >= k ? (1 - fx) * fy : 0) +
						(e >= k ? fx * fy : 0);
					if (share >= 0.5) {
						const at = (py * columns * 2 + px) * 4;
						const edge = k > 1 && share < 0.62;
						image.data.set(edge ? [255, 226, 180, 190] : RGBA[k - 1], at);
						break;
					}
				}
			}
		}
		paint.putImageData(image, 0, 0);
	});

	// The two to name: the largest, and the largest whose centre stands well away from it.
	const callouts = $derived.by(() => {
		if (!data) return [];
		const big = [...data.events].sort((a, b) => b.area - a.area);
		// Named only where the display on the right does not lie over it.
		const away = big.find(
			(one) =>
				one !== big[0] &&
				x(one.lon) > 200 &&
				x(one.lon) < 900 &&
				Math.hypot(x(one.lon) - x(big[0].lon), y(one.lat) - y(big[0].lat)) > 150
		);
		return [big[0], away]
			.filter((one) => one !== undefined)
			.map((event, k) => {
				const x0 = x(event.lon);
				const y0 = y(event.lat);
				const bx = Math.max(150, Math.min(720, x0 - (k ? 230 : 290)));
				const by = k ? 545 : 455;
				return { event, x0, y0, bx, by };
			});
	});
</script>

<section class="pf-hero" aria-labelledby="pf-head">
	<h1 id="pf-head">{headline}</h1>
	<div class="frame">
		<div class="layers">
			{#if data && grid}
				{#if relief}<img
						class="relief"
						{...imageAttrs(relief, '(max-width: 899px) 200vw, 100vw')}
						src={relief}
						alt=""
						fetchpriority="high"
					/>{/if}
				<canvas
					bind:this={canvas}
					width={data.map.columns * 2}
					height={data.map.rows * 2}
					style:top="{((NORTH - data.map.north) / (NORTH - SOUTH)) * 100}%"
					style:height="{((data.map.north - data.map.south) / (NORTH - SOUTH)) * 100}%"
				></canvas>
				<svg
					viewBox="0 0 {W} {H}"
					preserveAspectRatio="none"
					role="img"
					aria-label={words.map(shareWords(data.share.all), longDay(data.shown))}
				>
					{#each [60, 30, 0, -30, -60] as lat (lat)}
						<path class={['line', { equator: !lat }]} d="M0 {y(lat)}H{W}" />
						<text x="12" y={y(lat) - 5}
							>{lat ? `${Math.abs(lat)}° ${lat > 0 ? 'N' : 'S'}` : words.equator}</text
						>
					{/each}
					{#each [90, 120, 150, 180, 210, 240, 270, 300, 330, 0, 30, 60] as lon (lon)}
						<path class="line faint" d="M{x(lon)} 0V{H}" />
						<path class="tick" d="M{x(lon)} {H - 8}v8" />
						<text x={x(lon) + 5} y={H - 6}>{degrees(lon)}</text>
					{/each}
					{#each callouts as { event, x0, y0, bx, by } (event.id)}
						<g class="callout">
							<path d="M{x0} {y0}L{bx + 200} {by - 6}H{bx}" />
							<circle cx={x0} cy={y0} r="3.4" />
							<text class="ca" x={bx} y={by - 13}>{capital(event.name ?? '')}</text>
							<text class="cb" x={bx} y={by + 11}
								>{words.callout(
									words.strength[event.severity - 1] ?? '',
									event.days,
									million(event.area)
								)}</text
							>
						</g>
					{/each}
				</svg>
			{:else if still}
				<img class="still" {...imageAttrs(still.src, '100vw')} src={still.src} alt={still.alt} />
			{/if}
		</div>
	</div>
	<p class="state" role="status">{failed ? words.failed : ''}</p>
	<div class="hud">
		{#if data}<Display {data} />{/if}
	</div>
</section>

<style>
	.pf-hero {
		position: relative;
	}
	.frame {
		position: relative;
		overflow: hidden;
		aspect-ratio: 1440 / 600;
		min-block-size: 600px;
		background: #06131f;
	}
	.layers {
		position: absolute;
		inset: 0;
	}
	.layers > img,
	.layers > svg {
		position: absolute;
		inset: 0;
		inline-size: 100%;
		block-size: 100%;
		object-fit: fill;
	}
	canvas {
		position: absolute;
		left: 0;
		inline-size: 100%;
	}
	.still {
		object-fit: cover;
	}
	h1 {
		position: absolute;
		z-index: 2;
		inset-block-start: 26px;
		inset-inline-start: var(--pf-edge);
		max-inline-size: 12ch;
		margin: 0;
		font-size: 2.85rem;
		line-height: 1.04;
		font-weight: 300;
		text-shadow:
			0 0 22px #06131f,
			0 0 6px #06131f;
	}
	.hud {
		position: absolute;
		z-index: 2;
		inset-block-start: 22px;
		inset-inline-end: var(--pf-edge);
		inline-size: 372px;
	}
	.state {
		margin: 0;
		padding-inline: var(--pf-edge);
		color: var(--muted);
	}
	text {
		fill: #b9ced8;
		font-size: 11.5px;
	}
	.line {
		stroke: rgb(207 230 239 / 0.13);
		fill: none;
	}
	.equator {
		stroke: rgb(207 230 239 / 0.3);
		stroke-dasharray: 5 4;
	}
	.faint {
		stroke: rgb(207 230 239 / 0.09);
	}
	.tick {
		stroke: rgb(207 230 239 / 0.6);
	}
	.callout path {
		fill: none;
		stroke: rgb(255 255 255 / 0.75);
	}
	.callout circle {
		fill: #fff;
	}
	.callout text {
		paint-order: stroke;
		stroke: rgb(6 19 31 / 0.85);
		stroke-width: 3.5px;
	}
	.ca {
		fill: #fff;
		font-size: 14px;
	}
	.cb {
		fill: #d3e2e9;
		font-size: 12px;
	}
	@media (max-width: 899px) {
		h1 {
			position: static;
			padding-inline: var(--pf-edge);
			margin-block: 16px 12px;
			font-size: 2rem;
			max-inline-size: 16ch;
		}
		.frame {
			aspect-ratio: auto;
			min-block-size: 0;
			block-size: 260px;
		}
		/* The eastern Pacific in the middle, where the day's story is. */
		.layers {
			inline-size: 230%;
			left: -56%;
		}
		.callout,
		text {
			display: none;
		}
		.hud {
			position: static;
			inline-size: auto;
			margin: 12px var(--pf-edge) 0;
		}
	}
</style>
