<!-- The day's heat over the sea floor with our reefs on it, the worst of them named where they
are, the headline and the display. -->
<script lang="ts">
	import ViewSwitch from '../ViewSwitch.svelte';
	import { imageAttrs } from '#lib/pictures.ts';
	import { reefs as words } from '#lib/strings/pulse-reefs.ts';
	import { longDay, shortDay } from '../front/front.ts';
	import ReefDisplay from './ReefDisplay.svelte';
	import { colour, FRAME, labels, paintHeat, place } from './paint.ts';
	import {
		atLeast,
		BLEACHING,
		byHeat,
		calloutWords,
		DYING,
		headline,
		named,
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
	const callouts = $derived.by(() => {
		if (!data) return [];
		const list = named(data);
		const places = labels(list.map((r) => place(r.lon, r.lat)));
		return [...list].sort(byHeat).flatMap((reef) => {
			const at = places[list.indexOf(reef)];
			return at ? [{ reef, ...at }] : [];
		});
	});
	// Reefs at eight or more that the map rings and leaves without a name.
	const unnamed = $derived(
		data
			? atLeast(data.reefs, DYING).filter((r) => !callouts.some((c) => c.reef.id === r.id)).length
			: 0
	);
	const mask = $derived(pictures.sea ? `url("${encodeURI(pictures.sea)}")` : null);
	const key = [
		[5, words.map.weeks(4)],
		[9, '8'],
		[13, '12'],
		[21, words.map.most]
	] as const;
</script>

<section class="pr-hero" aria-labelledby="pr-head">
	<div class="say top">
		<ViewSwitch current="reefs" />
	</div>
	<div class="frame">
		<div class="layers">
			{#if data && grid}
				{#if pictures.relief}
					<img
						{...imageAttrs(pictures.relief, '(max-width: 899px) 115vw, 100vw', true)}
						src={pictures.relief}
						alt=""
					/>
				{/if}
				<canvas bind:this={canvas} width={FRAME.width} height={FRAME.height} style:mask-image={mask}
				></canvas>
				<svg
					viewBox="0 0 {FRAME.width} {FRAME.height}"
					role="img"
					aria-label={words.map.alt(
						longDay(data.shown),
						atLeast(data.reefs, DYING).length,
						data.reefs.length
					)}
				>
					{#each callouts as { reef, x, y, tx, ty } (reef.id)}
						<g class="callout">
							<path d="M{x} {y}L{tx > x ? tx - 8 : tx + 178} {ty - 5}H{tx > x ? tx + 176 : tx}" />
							<text class="ca" x={tx} y={ty - 13}>{reef.short}</text>
							<text class="cb" x={tx} y={ty + 13}>{calloutWords(data, reef)}</text>
						</g>
					{/each}
					{#each dots as { reef, x, y, ringed } (reef.id)}
						<circle class="halo" cx={x} cy={y} r={ringed ? 8.5 : 6.5} />
						<circle class={ringed ? 'hot' : 'dot'} cx={x} cy={y} r={ringed ? 5.4 : 3.7} />
					{/each}
				</svg>
			{/if}
		</div>
	</div>
	<h1 id="pr-head">{said}</h1>
	<p class="foot">
		<span><i class="white"></i>{words.map.reef}</span>
		{#each key as [weeks, text] (text)}
			<span><i style:background={colour(weeks)}></i>{text}</span>
		{/each}
		{#if unnamed}<span class="unnamed">{words.map.unnamed(unnamed)}</span>{/if}
	</p>
	<p class="state" role="status">{failed ? words.failed : ''}</p>
	<div class={['plate', { waiting: !data && !failed }]}>
		{#if data}<ReefDisplay {data} />{/if}
	</div>
</section>

<style>
	.pr-hero {
		position: relative;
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
		inset-block-start: 602px;
		inset-inline-end: var(--pf-edge);
		display: flex;
		flex-wrap: wrap;
		gap: 0 26px;
		margin: 0;
		padding: 9px 18px 9px 14px;
		border-radius: 10px;
		background: rgb(6 52 86 / 0.7);
		color: #dbe8ee;
		font-size: 0.84rem;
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
	@media (max-width: 899px) {
		.say {
			position: static;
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
		.callout {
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
		.foot,
		.plate {
			position: static;
			inline-size: auto;
		}
		.foot {
			margin: 10px var(--pf-edge) 0;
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
