<!-- The day's heat over the sea floor with our reefs on it, the worst of them named where they
are, the headline and the display. -->
<script lang="ts">
	import ViewSwitch from '../ViewSwitch.svelte';
	import { imageAttrs } from '#lib/pictures.ts';
	import { reefs as words } from '#lib/strings/pulse-reefs.ts';
	import { longDay, shortDay } from '../front/front.ts';
	import ReefDisplay from './ReefDisplay.svelte';
	import { colour, FRAME, labels, labelWidth, paintHeat, place, type Box } from './paint.ts';
	import {
		atLeast,
		BLEACHING,
		calloutWords,
		DYING,
		headline,
		named,
		type Reef,
		type ReefData
	} from './reefs.ts';

	let {
		data,
		grid,
		pictures,
		failed
	}: {
		data: ReefData | null;
		grid: Uint8Array | null;
		pictures: { relief: string | null; sea: string | null };
		failed: boolean;
	} = $props();

	const said = $derived(data ? headline(data, shortDay(data.shown)) : words.without);

	let canvas = $state<HTMLCanvasElement>();
	$effect(() => {
		if (!canvas || !data || !grid) return;
		const painted = paintHeat(grid, data.map);
		canvas.getContext('2d')!.putImageData(new ImageData(painted, FRAME.width, FRAME.height), 0, 0);
	});

	const dots = $derived(
		(data?.reefs ?? []).map((reef) => {
			const [x, y] = place(reef.lon, reef.lat);
			return { reef, x, y, ringed: reef.now >= BLEACHING };
		})
	);
	// The map's own width, and what lies over it, which the names keep clear of.
	let width = $state(0);
	let frame = $state<HTMLElement>();
	let say = $state<HTMLElement>();
	let head = $state<HTMLElement>();
	let key = $state<HTMLElement>();
	let plate = $state<HTMLElement>();
	let sizes = $state({ say: 0, head: 0, key: 0, plate: 0 });
	let taken = $state.raw<Box[]>([]);
	$effect(() => {
		// Read again when any of them, or the map, changes size.
		if (!width || !frame || !(sizes.head + sizes.plate + sizes.say + sizes.key)) return;
		const from = frame.getBoundingClientRect();
		// The switch is as wide as its words, not as the block that holds it.
		taken = [say?.querySelector('nav'), head, key, plate].flatMap((one) => {
			if (!one) return [];
			const r = one.getBoundingClientRect();
			return [
				{
					x0: r.left - from.left,
					y0: r.top - from.top,
					x1: r.right - from.left,
					y1: r.bottom - from.top
				}
			];
		});
	});

	// The layers keep the frame's shape: wider than 1440 they grow, narrower they shift.
	const seen = $derived((reef: Reef): [number, number] => {
		const [x, y] = place(reef.lon, reef.lat);
		const scale = Math.max(width, FRAME.width) / FRAME.width;
		return [x * scale + Math.min(0, (width - FRAME.width) * 0.45), y * scale];
	});
	const callouts = $derived.by(() => {
		if (!data || !width) return [];
		const list = named(data);
		const places = labels(
			{ width, height: FRAME.height },
			taken,
			list.map((reef) => ({
				at: seen(reef),
				width: labelWidth(reef.short, calloutWords(data, reef))
			}))
		);
		return list.flatMap((reef, i) => (places[i] ? [{ reef, ...places[i] }] : []));
	});
	// Reefs at eight or more that the map rings and leaves without a name.
	const unnamed = $derived(
		data
			? atLeast(data.reefs, DYING).filter((r) => !callouts.some((c) => c.reef.id === r.id)).length
			: 0
	);
	const mask = $derived(pictures.sea ? `url("${encodeURI(pictures.sea)}")` : null);
	// The map in words, with the numbers of the reefs named on it.
	const alt = $derived(
		data
			? words.map.alt(
					longDay(data.shown),
					atLeast(data.reefs, DYING).length,
					data.reefs.length,
					named(data)
						.map((reef) => `${reef.short} ${reef.now.toFixed(1)}`)
						.join(', ')
				)
			: ''
	);
	const scale = [
		[5, words.map.weeks(4)],
		[9, '8'],
		[13, '12'],
		[21, words.map.most]
	] as const;
</script>

<section class="pr-hero" aria-labelledby="pr-head">
	<div class="say" bind:this={say} bind:offsetHeight={sizes.say}>
		<ViewSwitch current="reefs" />
	</div>
	<div class="frame" bind:this={frame} bind:clientWidth={width}>
		<div class="layers">
			<!-- The relief's address is the page's own, so it stands before the day's data come. -->
			{#if pictures.relief}
				<img
					{...imageAttrs(pictures.relief, '(max-width: 899px) 115vw, 100vw', true)}
					src={pictures.relief}
					alt=""
				/>
			{/if}
			{#if data && grid}
				<canvas bind:this={canvas} width={FRAME.width} height={FRAME.height} style:mask-image={mask}
				></canvas>
				<svg viewBox="0 0 {FRAME.width} {FRAME.height}" aria-hidden="true">
					{#each dots as { reef, x, y, ringed } (reef.id)}
						<circle class="halo" cx={x} cy={y} r={ringed ? 8.5 : 6.5} />
						<circle class={ringed ? 'hot' : 'dot'} cx={x} cy={y} r={ringed ? 5.4 : 3.7} />
					{/each}
				</svg>
			{/if}
		</div>
		{#if data && grid}
			<svg class="names" role="img" aria-label={alt}>
				{#each callouts as { reef, x, y, tx, ty, width: wide, end } (reef.id)}
					<g class="callout">
						<path d="M{x} {y}L{end[0]} {end[1]}H{tx > x ? tx + wide : tx}" />
						<text class="ca" x={tx} y={ty - 13}>{reef.short}</text>
						<text class="cb" x={tx} y={ty + 13}>{calloutWords(data, reef)}</text>
					</g>
				{/each}
			</svg>
		{/if}
	</div>
	<h1 id="pr-head" aria-live="polite" bind:this={head} bind:offsetHeight={sizes.head}>{said}</h1>
	<!-- Where the map is too narrow for names on it, they stand here. -->
	{#if data}
		<ul class="told">
			{#each named(data) as reef (reef.id)}
				<li><b>{reef.short}</b> {calloutWords(data, reef)}</li>
			{/each}
		</ul>
	{/if}
	<div class="foot" bind:this={key} bind:offsetHeight={sizes.key}>
		<p>
			<span><i class="white"></i>{words.map.reef}</span>
			{#each scale as [weeks, text] (text)}
				<span><i style:background={colour(weeks)}></i>{text}</span>
			{/each}
		</p>
		<p class="means">{words.map.open} {words.map.means}</p>
		{#if unnamed}<p class="unnamed">{words.map.unnamed(unnamed)}</p>{/if}
	</div>
	<p class="state" role="status">{failed ? words.failed : ''}</p>
	<div
		class={['plate', { waiting: !data && !failed }]}
		bind:this={plate}
		bind:offsetHeight={sizes.plate}
	>
		{#if data}<ReefDisplay {data} />{/if}
	</div>
</section>

<style>
	.pr-hero {
		position: relative;
		container: pr / inline-size;
	}
	.frame {
		container-type: normal;
	}
	.frame {
		position: relative;
		overflow: hidden;
		block-size: 660px;
		background: #0a3a62;
	}
	/* The frame keeps its shape; where the page is narrower, the Pacific keeps its place. */
	.layers {
		position: absolute;
		inset-block-start: 0;
		inline-size: max(100%, 1440px);
		aspect-ratio: 1440 / 660;
		margin-inline-start: min(0px, (100% - 1440px) * 0.45);
	}
	.layers > * {
		position: absolute;
		inset: 0;
		inline-size: 100%;
		block-size: 100%;
	}
	canvas {
		mask-size: 100% 100%;
		mask-mode: alpha;
	}
	/* The switch and the headline keep a darker water under them. */
	.frame::before,
	.frame::after {
		content: '';
		position: absolute;
		z-index: 1;
		pointer-events: none;
	}
	.frame::before {
		inset: auto auto 0 0;
		inline-size: 760px;
		block-size: 260px;
		background: radial-gradient(ellipse at 20% 90%, rgb(4 44 76 / 0.78), transparent 68%);
	}
	.frame::after {
		inset: 0 auto auto 0;
		inline-size: 560px;
		block-size: 110px;
		background: radial-gradient(ellipse at 20% 0, rgb(4 44 76 / 0.7), transparent 70%);
	}
	.say {
		position: absolute;
		z-index: 2;
		inset-block-start: 10px;
		inset-inline-start: var(--pf-edge);
		text-shadow: 0 0 20px #06395c;
	}
	h1 {
		position: absolute;
		z-index: 2;
		inset-block-start: 660px;
		inset-inline-start: var(--pf-edge);
		translate: 0 calc(-100% - 26px);
		max-inline-size: 19ch;
		margin: 0;
		font-size: 2.85rem;
		line-height: 1.05;
		font-weight: 300;
		text-shadow:
			0 0 20px #06395c,
			0 0 6px #06395c;
	}
	svg {
		z-index: 1;
	}
	.names {
		position: absolute;
		z-index: 2;
		inset: 0;
		inline-size: 100%;
		block-size: 100%;
	}
	.told {
		display: none;
	}
	.halo {
		fill: rgb(6 50 79 / 0.5);
	}
	.dot {
		fill: #fff;
	}
	.hot {
		fill: #ff6f73;
		stroke: #fff;
		stroke-width: 2.4;
	}
	.plate {
		position: absolute;
		z-index: 2;
		inset-block-start: 22px;
		inset-inline-end: var(--pf-edge);
		inline-size: 372px;
	}
	.foot {
		position: absolute;
		z-index: 2;
		inset-block-start: 660px;
		inset-inline-end: var(--pf-edge);
		translate: 0 calc(-100% - 12px);
		max-inline-size: clamp(430px, 40%, 520px);
		margin: 0;
		padding: 9px 18px 9px 14px;
		border-radius: 10px;
		background: rgb(6 52 86 / 0.7);
		color: #dbe8ee;
		font-size: 0.84rem;
	}
	.foot p {
		display: flex;
		flex-wrap: wrap;
		gap: 0 24px;
		margin: 0;
	}
	.foot .means,
	.foot .unnamed {
		margin-block-start: 4px;
		color: #d3e8f1;
		font-size: 0.8rem;
	}
	.foot i {
		display: inline-block;
		inline-size: 11px;
		block-size: 11px;
		margin-inline-end: 7px;
		border-radius: 3px;
	}
	.foot .white {
		border-radius: 50%;
		background: #fff;
	}
	.state {
		margin: 0;
		padding-inline: var(--pf-edge);
		color: var(--muted);
	}
	text {
		paint-order: stroke;
		stroke: rgb(6 57 92 / 0.85);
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
	.callout path {
		fill: none;
		stroke: rgb(255 255 255 / 0.7);
	}
	/* In rem, so that large text on a wide screen flows as a narrow page does. */
	@container pr (max-width: 56.24rem) {
		.say,
		.foot,
		.plate {
			position: static;
			inline-size: auto;
			max-inline-size: none;
			translate: none;
		}
		.say {
			padding-inline: var(--pf-edge);
		}
		h1 {
			position: static;
			translate: none;
			max-inline-size: 16ch;
			margin: 14px var(--pf-edge) 0;
			font-size: 2rem;
		}
		/* One whole turn of the world in the narrow frame. */
		.frame {
			block-size: auto;
			aspect-ratio: 1260 / 660;
		}
		.layers {
			inline-size: calc(100% * 1440 / 1260);
			margin-inline-start: 0;
		}
		.frame::before,
		.frame::after,
		.names {
			display: none;
		}
		/* The map is a third of its size here: the dots are drawn larger to stay seen. */
		.halo {
			r: 15px;
		}
		.dot {
			r: 10px;
		}
		.hot {
			r: 13px;
			stroke-width: 5;
		}
		.told {
			display: grid;
			gap: 2px;
			margin: 10px var(--pf-edge) 0;
			padding: 0;
			list-style: none;
			color: #d3e8f1;
			font-size: 0.9rem;
		}
		.told b {
			color: #fff;
			font-weight: 500;
		}
		.foot {
			margin: 10px var(--pf-edge) 0;
		}
		.foot p:first-child {
			gap: 6px 18px;
		}
		.plate {
			margin: 12px var(--pf-edge) 16px;
		}
		@media (scripting: enabled) {
			.plate.waiting {
				min-block-size: 480px;
			}
			h1 {
				min-block-size: 3.2em;
			}
		}
	}
</style>
