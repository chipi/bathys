<!-- The day's heatwaves in their true shapes over the sea floor, with the frame's degrees, the
headline, the largest two named where they are, and the display. -->
<script lang="ts">
	import { imageAttrs } from '#lib/pictures.ts';
	import { front as words } from '#lib/strings/pulse-front.ts';
	import ViewSwitch from '../ViewSwitch.svelte';
	import Display from './Display.svelte';
	import { heat } from './paint.ts';
	import { areaName, longDay, million, shareWords, type PulseData } from './front.ts';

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

	const STRENGTHS = ['#deaa58', '#e77034', '#cd3034', '#8e164a'];

	// On a desktop narrower than the picture, the map keeps its shape and is cut at the sides, mostly
	// at the west, so that the eastern Pacific stays in view. `cut` and `clear` bound what a reader
	// sees of it left of the display, in the picture's own units, which are then pixels.
	let width = $state(0);
	let hud = $state<HTMLElement>();
	const narrowed = $derived(width > 0 && width < W);
	const cut = $derived(narrowed ? (W - width) * 0.8 : 0);
	const clear = $derived(narrowed && hud ? cut + hud.offsetLeft : W);
	// The room a name takes, and the space kept beside it.
	const NAME = 250;
	const EDGE = 16;

	let canvas = $state<HTMLCanvasElement>();

	// Drawn at twice the grid, so that a dense screen shows no steps.
	$effect(() => {
		if (!canvas || !data || !grid) return;
		const { columns, rows } = data.map;
		const paint = canvas.getContext('2d')!;
		paint.putImageData(new ImageData(heat(grid, columns, rows, 2), columns * 2, rows * 2), 0, 0);
	});

	// Whether the line from `a` to `b` passes through a box.
	const crosses = (a: number[], b: number[], box: number[]) =>
		Array.from({ length: 41 }, (_, i) => i / 40).some((t) => {
			const [px, py] = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
			return px > box[0] && px < box[2] && py > box[1] && py < box[3];
		});
	// The line from a heatwave to its name, never through either line of the name's words: under
	// the name where that is clear, otherwise past the words to the end of an outer rule.
	function leader(x0: number, y0: number, bx: number, by: number): string {
		const through = (to: number[]) =>
			[
				[bx, by - 27, bx + 165, by - 9],
				[bx, by - 1, bx + NAME, by + 15]
			].some((box) => crosses([x0, y0], to, box));
		if (!through([bx + 200, by - 6])) return `M${x0} ${y0}L${bx + 200} ${by - 6}H${bx}`;
		const rule = y0 > by ? by + 19 : by - 31;
		const near = x0 > bx + NAME / 2 ? bx + NAME : bx;
		const far = near === bx ? bx + NAME : bx;
		return `M${x0} ${y0}L${near} ${rule}H${far}`;
	}
	// Where the headline stands over a map that is cut, from the top of the frame.
	const HEADLINE_FOOT = 260;

	// The two to name: the largest, and the largest whose centre stands well away from it.
	const callouts = $derived.by(() => {
		if (!data) return [];
		const big = [...data.events]
			.sort((a, b) => b.area - a.area)
			.filter((one) => !narrowed || (x(one.lon) > cut && x(one.lon) < clear));
		// Named only where the display on the right does not lie over it.
		const away = big.find(
			(one) =>
				one !== big[0] &&
				(narrowed || (x(one.lon) > 200 && x(one.lon) < 900)) &&
				Math.hypot(x(one.lon) - x(big[0].lon), y(one.lat) - y(big[0].lat)) > 150
		);
		return [big[0], away]
			.filter((one) => one !== undefined)
			.map((event, k) => {
				const x0 = x(event.lon);
				const y0 = y(event.lat);
				const from = x0 - (k ? 230 : 290);
				const bx = narrowed
					? Math.max(cut + EDGE, Math.min(clear - NAME - EDGE, from))
					: Math.max(150, Math.min(720, from));
				// Where the map is cut, the key lies under more of it: the second name stands higher.
				const by = k ? (narrowed ? 515 : 545) : 455;
				return { event, x0, y0, bx, by };
			});
	});
</script>

<section class="pf-hero" aria-labelledby="pf-head">
	<div class="say">
		<ViewSwitch current="heat" />
		<h1 id="pf-head">{headline}</h1>
	</div>
	<div class="frame" bind:clientWidth={width}>
		<div class="layers">
			<!-- The still is a picture of an older day: under the words of a known day stands the ground
			     alone until that day's map is there. -->
			{#if data}
				{#if relief}<img
						class="relief"
						{...imageAttrs(relief, '(max-width: 899px) 200vw, (max-width: 1439px) 1440px, 100vw')}
						src={relief}
						alt=""
						fetchpriority="high"
					/>{/if}
				{#if grid}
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
							<!-- On a narrower desktop the headline stands where the upper degrees would. -->
							{#if !narrowed || width < 900 || y(lat) > HEADLINE_FOOT}
								<text x={cut + 12} y={y(lat) - 5}
									>{lat ? `${Math.abs(lat)}° ${lat > 0 ? 'N' : 'S'}` : words.equator}</text
								>
							{/if}
						{/each}
						{#each [90, 120, 150, 180, 210, 240, 270, 300, 330, 0, 30, 60] as lon (lon)}
							<path class="line faint" d="M{x(lon)} 0V{H}" />
							<path class="tick" d="M{x(lon)} {H - 8}v8" />
							<!-- A degree that the cut would halve is left out. -->
							{#if !narrowed || (x(lon) >= cut && x(lon) + 45 <= cut + width)}
								<text x={x(lon) + 5} y={H - 6}>{degrees(lon)}</text>
							{/if}
						{/each}
						{#each callouts as { event, x0, y0, bx, by } (event.id)}
							<g class="callout">
								<path d={leader(x0, y0, bx, by)} />
								<circle cx={x0} cy={y0} r="3.4" />
								<text class="ca" x={bx} y={by - 13}>{areaName(event.name ?? '')}</text>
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
				{/if}
			{:else if still}
				<img class="still" {...imageAttrs(still.src, '100vw')} src={still.src} alt={still.alt} />
			{/if}
		</div>
	</div>
	{#if data}
		<ul class="key" aria-label={words.mapKey}>
			{#each words.strength as name, k (name)}
				<li><i style:background={STRENGTHS[k]}></i>{name}</li>
			{/each}
		</ul>
	{/if}
	<p class="state" role="status">{failed ? words.failed : ''}</p>
	<div bind:this={hud} class={['hud', { waiting: !data && !failed }]}>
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
		/* A stated width, or the least height widens the frame past the page. */
		inline-size: 100%;
		background: #06131f;
	}
	.layers {
		position: absolute;
		inset: 0;
		inline-size: max(100%, 1440px);
		left: min(0px, (100% - 1440px) * 0.8);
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
	.say {
		position: absolute;
		z-index: 2;
		inset-block-start: 10px;
		inset-inline-start: var(--pf-edge);
	}
	h1 {
		max-inline-size: 12ch;
		margin: 8px 0 0;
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
	.key {
		position: absolute;
		z-index: 2;
		inset-block-start: 540px;
		inset-inline-start: var(--pf-edge);
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
		margin: 0;
		padding: 5px 10px;
		list-style: none;
		border-radius: 8px;
		background: rgb(5 15 25 / 0.8);
		color: var(--ink);
		font-size: 0.78rem;
	}
	.key li {
		display: flex;
		align-items: center;
		gap: 6px;
	}
	.key i {
		inline-size: 10px;
		block-size: 10px;
		border-radius: 2px;
	}
	.state {
		margin: 0;
		padding-inline: var(--pf-edge);
		color: var(--muted);
	}
	text {
		fill: #b9ced8;
		font-size: 12.5px;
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
		.key {
			position: static;
			margin: 8px var(--pf-edge) 0;
		}
		.say {
			position: static;
			padding-inline: var(--pf-edge);
		}
		h1 {
			margin-block: 8px 12px;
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
		@media (scripting: enabled) {
			.hud.waiting {
				min-block-size: 520px;
			}
			h1 {
				min-block-size: 3.2em;
			}
		}
	}
</style>
