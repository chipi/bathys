<!-- The day's heat over the sea floor with our reefs on it, the worst of them named where they
are, the headline and the display. -->
<script lang="ts">
	import ViewSwitch from '../ViewSwitch.svelte';
	import { imageAttrs } from '#lib/pictures.ts';
	import { reefs as words } from '#lib/strings/pulse-reefs.ts';
	import { longDay, shortDay } from '../front/front.ts';
	import ReefDisplay from './ReefDisplay.svelte';
	import { labelWidth, placeLabels, type Box } from '../ice/labels.ts';
	import { colour, FRAME, paintHeat, seenAt } from './paint.ts';
	import {
		atLeast,
		BLEACHING,
		calloutWords,
		DYING,
		headline,
		named,
		step,
		told,
		westToEast,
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
					x: r.left - from.left,
					y: r.top - from.top,
					r: r.right - from.left,
					b: r.bottom - from.top
				}
			];
		});
	});

	// The right column holds the display and under it the key; where they need more than the map's
	// own height, the frame grows.
	const tall = $derived(Math.max(FRAME.height, 22 + sizes.plate + 12 + sizes.key + 12));
	const seen = $derived((reef: Reef) => seenAt(width, reef.lon, reef.lat));
	const callouts = $derived.by(() => {
		if (!data || !width) return [];
		const list = named(data);
		// The other reefs' dots are kept clear of too.
		const dots = data.reefs
			.filter((reef) => !list.includes(reef))
			.map((reef) => {
				const [x, y] = seen(reef);
				return { x: x - 7, y: y - 7, r: x + 7, b: y + 7 };
			});
		return placeLabels(
			{ width, height: FRAME.height },
			[...taken, ...dots],
			list.map((reef) => {
				const at = seen(reef);
				// A reef of the north has its name above it, one of the south below.
				const [dx, dy] = reef.lat > 0 ? [25, -72] : [45, 115];
				return {
					key: reef.id,
					at,
					label: [at[0] + dx, at[1] + dy] as [number, number],
					width: labelWidth(reef.short, calloutWords(data, reef))
				};
			})
		).map((one) => ({ ...one, reef: list.find((reef) => reef.id === one.key)! }));
	});

	// The dots, west to east: one stop of the keyboard, walked with the arrows.
	const walked = $derived(data ? westToEast(data.reefs) : []);
	const pins = $derived(
		walked.map((reef) => {
			const [x, y] = seen(reef);
			return { reef, x, y, ringed: reef.now >= BLEACHING };
		})
	);
	let stop = $state(0);
	let pointed = $state.raw<Reef | null>(null);
	function walk(event: KeyboardEvent, k: number) {
		if (event.key === 'Escape') pointed = null;
		const to = step(event.key, k, walked.length);
		if (to === undefined) return;
		event.preventDefault();
		stop = to;
		const dots = (event.currentTarget as SVGElement).parentElement!.querySelectorAll('.pin');
		(dots[to] as SVGElement).focus();
	}
	const tag = $derived.by(() => {
		if (!pointed || !data || !width) return null;
		const [x, y] = seen(pointed);
		return {
			text: told(data, pointed, shortDay(data.shown)),
			left: Math.max(8, Math.min(width - 248, x + 12)),
			top: Math.max(8, y - 56)
		};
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

<section class="pr-hero" aria-labelledby="pr-head" style:--pr-h="{tall}px">
	<div class="say" bind:this={say} bind:offsetHeight={sizes.say}>
		<ViewSwitch current="reefs" />
	</div>
	<div class="words" bind:this={head} bind:offsetHeight={sizes.head}>
		<h1 id="pr-head" aria-live="polite">{said}</h1>
		<p class="means">{words.map.open} {words.map.means}</p>
		{#if unnamed}<p class="means unnamed">{words.map.unnamed(unnamed)}</p>{/if}
	</div>
	<!-- The map's width is read from a line of no height beside it. The frame's own height follows the
	plate and the key: watching it for its width too would have it resize what is being watched. -->
	<div bind:clientWidth={width}></div>
	<div class="frame" bind:this={frame}>
		<div class="layers">
			<!-- The relief's address is the page's own, so it stands before the day's data come. -->
			{#if pictures.relief}
				<img
					{...imageAttrs(pictures.relief, '(max-width: 1260px) 115vw, 1440px', true)}
					src={pictures.relief}
					alt=""
				/>
			{/if}
			{#if data && grid}
				<canvas bind:this={canvas} width={FRAME.width} height={FRAME.height} style:mask-image={mask}
				></canvas>
			{/if}
		</div>
		{#if data && width}
			<svg class="names" role="group" aria-label={alt}>
				{#each callouts as { key, reef, at: [x, y], label: [tx, ty], width: wide } (key)}
					<g class="callout">
						<path
							d="M{x} {y}L{tx > x ? tx - 10 : tx + wide} {ty - 5}H{tx > x ? tx + wide - 10 : tx}"
						/>
						<text class="ca" x={tx} y={ty - 13}>{reef.short}</text>
						<text class="cb" x={tx} y={ty + 13}>{calloutWords(data, reef)}</text>
					</g>
				{/each}
				<g role="group" aria-label={words.map.reefs}>
					{#each pins as { reef, x, y, ringed }, k (reef.id)}
						<g
							class="pin"
							role="button"
							tabindex={k === stop ? 0 : -1}
							aria-label={told(data, reef, shortDay(data.shown))}
							onfocus={() => ((stop = k), (pointed = reef))}
							onblur={() => (pointed = null)}
							onpointerenter={() => (pointed = reef)}
							onpointerleave={() => (pointed = null)}
							onclick={() => (pointed = reef)}
							onkeydown={(event) => walk(event, k)}
						>
							<circle class="reach" cx={x} cy={y} r="11" />
							<circle class="halo" cx={x} cy={y} r={ringed ? 8.5 : 6} />
							<circle class={ringed ? 'hot' : 'dot'} cx={x} cy={y} r={ringed ? 5.4 : 3.5} />
						</g>
					{/each}
				</g>
			</svg>
		{/if}
		{#if tag}
			<p class="tag" style:left="{tag.left}px" style:top="{tag.top}px" aria-hidden="true">
				{tag.text}
			</p>
		{/if}
	</div>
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
			<span><i class="ring"></i>{words.map.ringed}</span>
			{#each scale as [weeks, text] (text)}
				<span><i style:background={colour(weeks)}></i>{text}</span>
			{/each}
			<span><i class="aqua"></i>{words.map.below}</span>
		</p>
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
		block-size: var(--pr-h, 660px);
		background: #0a3a62;
	}
	/* The map as paint.ts places it: never larger than drawn, centred on a wider page, and small
	enough on a narrower one that a whole turn of the world is seen. */
	.layers {
		position: absolute;
		inset-block-start: 0;
		inline-size: min(1440px, 100% * 1440 / 1260);
		aspect-ratio: 1440 / 660;
		margin-inline-start: max(0px, (100% - 1440px) / 2);
	}
	@media (min-width: 1441px) {
		.layers {
			mask-image: linear-gradient(90deg, transparent, #000 7%, #000 93%, transparent);
		}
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
	/* The left column: the headline and what its words mean, kept off the display's column. */
	.words {
		position: absolute;
		z-index: 2;
		inset-block-start: var(--pr-h, 660px);
		inset-inline-start: var(--pf-edge);
		translate: 0 calc(-100% - 20px);
		inline-size: min(560px, 100% - var(--pf-edge) * 2 - 392px);
		text-shadow:
			0 0 20px #06395c,
			0 0 6px #06395c;
	}
	h1 {
		max-inline-size: 19ch;
		margin: 0;
		font-size: 2.85rem;
		line-height: 1.05;
		font-weight: 300;
	}
	.means {
		max-inline-size: 58ch;
		margin: 10px 0 0;
		color: #e4f3f9;
		font-size: 0.84rem;
		line-height: 1.4;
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
	.names {
		pointer-events: none;
	}
	.pin {
		pointer-events: auto;
		cursor: pointer;
		outline: none;
	}
	.reach {
		fill: transparent;
	}
	.pin:focus-visible .reach,
	.pin:hover .reach {
		stroke: var(--accent);
		stroke-width: 2;
	}
	.tag {
		position: absolute;
		z-index: 3;
		inline-size: 240px;
		margin: 0;
		padding: 6px 10px;
		border-radius: 8px;
		background: rgb(6 40 66 / 0.94);
		color: #fff;
		font-size: 0.8rem;
		line-height: 1.4;
		pointer-events: none;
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
		inset-block-start: var(--pr-h, 660px);
		inset-inline-end: var(--pf-edge);
		translate: 0 calc(-100% - 12px);
		box-sizing: border-box;
		inline-size: 372px;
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
	.foot .ring {
		border: 2px solid #fff;
		border-radius: 50%;
		background: #ff6f73;
	}
	.foot .aqua {
		border-radius: 50%;
		background: #a5f1ea;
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
		.words {
			position: static;
			translate: none;
			inline-size: auto;
			margin: 4px var(--pf-edge) 12px;
		}
		h1 {
			max-inline-size: 16ch;
			font-size: 2rem;
		}
		/* The frame is as tall as its map. */
		.frame {
			block-size: auto;
			aspect-ratio: 1260 / 660;
		}
		.frame::before,
		.frame::after,
		.callout,
		.unnamed,
		.tag {
			display: none;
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
