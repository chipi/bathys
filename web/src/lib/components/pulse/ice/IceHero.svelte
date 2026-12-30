<!-- The day's sea ice over the sea floor, seen from above one pole, with the headline, the seas
furthest from their usual named where they are, and the display. -->
<script lang="ts">
	import ViewSwitch from '../ViewSwitch.svelte';
	import { imageAttrs } from '#lib/pictures.ts';
	import { ice as words } from '#lib/strings/pulse-ice.ts';
	import { longDay, shortDay } from '../front/front.ts';
	import IceDisplay from './IceDisplay.svelte';
	import { calledOut, headline, POLES, seaWords, type IceData, type Pole } from './ice.ts';
	import { FRAME, paintIce, place } from './paint.ts';

	let {
		data,
		grid,
		pole,
		pictures,
		failed
	}: {
		data: IceData | null;
		grid: Uint8Array | null;
		pole: Pole;
		pictures: Record<Pole, { relief: string | null; sea: string | null }>;
		failed: boolean;
	} = $props();

	const said = $derived(
		data ? headline(pole, data.poles[pole], shortDay(data.shown)) : words.without
	);

	let canvas = $state<HTMLCanvasElement>();
	$effect(() => {
		if (!canvas || !data || !grid) return;
		const painted = paintIce(grid, data.map, pole);
		canvas.getContext('2d')!.putImageData(new ImageData(painted, FRAME.width, FRAME.height), 0, 0);
	});

	// Where each sea's name stands: a point of the sea in the projection, in km from the pole, and
	// the place of its label in the frame.
	const ANCHORS: Record<string, { at: [number, number]; label: [number, number] }> = {
		barents: { at: [1255, -205], label: [745, 420] },
		kara: { at: [1486, 693], label: [745, 200] },
		hudson: { at: [-2288, -2747], label: [60, 588] },
		baffin: { at: [-677, -2075], label: [760, 610] },
		bellingshausen: { at: [-2117, -914], label: [60, 400] },
		weddell: { at: [-1148, 2316], label: [740, 52] }
	};
	const callouts = $derived(
		data
			? calledOut(data.poles[pole]).map(({ key, share }) => {
					const { at, label } = ANCHORS[key];
					const [x, y] = place(pole, ...at);
					const [tx, ty] = label;
					return { key, share, x, y, tx, ty };
				})
			: []
	);
	const mask = $derived(pictures[pole].sea ? `url("${encodeURI(pictures[pole].sea)}")` : null);
	const chosen = (p: Pole) => (p === 'N' ? '/pulse/ice' : '/pulse/ice?pole=antarctic');
</script>

<section class="pi-hero" aria-labelledby="pi-head">
	<div class="say">
		<ViewSwitch current="ice" />
		<h1 id="pi-head">{said}</h1>
	</div>
	<div class="frame">
		<div class={['layers', pole]}>
			{#if data && grid}
				{#if pictures[pole].relief}
					{#key pole}<img
							{...imageAttrs(pictures[pole].relief, '(max-width: 899px) 240vw, 100vw', true)}
							src={pictures[pole].relief}
							alt=""
						/>{/key}
				{/if}
				<canvas bind:this={canvas} width={FRAME.width} height={FRAME.height} style:mask-image={mask}
				></canvas>
				<svg
					viewBox="0 0 {FRAME.width} {FRAME.height}"
					role="img"
					aria-label={words.map.alt(
						words.poles[pole],
						longDay(data.shown),
						data.poles[pole].extent.toFixed(2)
					)}
				>
					{#each callouts as { key, share, x, y, tx, ty } (key)}
						<g class="callout">
							<path d="M{x} {y}L{tx > x ? tx - 10 : tx + 178} {ty - 5}H{tx > x ? tx + 168 : tx}" />
							<circle cx={x} cy={y} r="3.4" />
							<text class="ca" x={tx} y={ty - 13}>{words.seas[key].name}</text>
							<text class="cb" x={tx} y={ty + 13}>{seaWords(key, share)}</text>
						</g>
					{/each}
				</svg>
			{/if}
		</div>
	</div>
	<div class="foot">
		<nav aria-label={words.map.names}>
			{#each POLES as one (one)}
				<a
					href={chosen(one)}
					data-sveltekit-noscroll
					data-sveltekit-replacestate
					aria-current={one === pole ? 'true' : undefined}>{words.poles[one]}</a
				>
			{/each}
		</nav>
		<span><i class="white"></i>{words.map.ice}</span>
		<span><i class="orange"></i>{words.map.missing}</span>
	</div>
	<p class="state" role="status">{failed ? words.failed : ''}</p>
	<div class={['hud', { waiting: !data && !failed }]}>
		{#if data}<IceDisplay {data} {pole} />{/if}
	</div>
</section>

<style>
	.pi-hero {
		position: relative;
	}
	.frame {
		position: relative;
		overflow: hidden;
		block-size: 680px;
		background: #06131f;
	}
	/* The frame keeps its shape; where the page is narrower, the pole keeps its place. */
	.layers {
		position: absolute;
		inset-block-start: 0;
		inline-size: max(100%, 1440px);
		aspect-ratio: 1440 / 680;
		margin-inline-start: min(0px, (100% - 1440px) * 0.4);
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
	/* The headline keeps a dark ground under it, over the map. */
	.frame::before {
		content: '';
		position: absolute;
		z-index: 1;
		inset: 0 auto auto 0;
		inline-size: 46%;
		block-size: 330px;
		background: radial-gradient(ellipse at 20% 22%, rgb(4 13 22 / 0.9), transparent 66%);
		pointer-events: none;
	}
	.say {
		position: absolute;
		z-index: 2;
		inset-block-start: 10px;
		inset-inline-start: var(--pf-edge);
	}
	h1 {
		max-inline-size: 12.5ch;
		margin: 8px 0 0;
		font-size: 2.85rem;
		line-height: 1.05;
		font-weight: 300;
		text-shadow:
			0 0 22px #06131f,
			0 0 6px #06131f;
	}
	svg {
		z-index: 1;
	}
	.hud {
		position: absolute;
		z-index: 2;
		inset-block-start: 22px;
		inset-inline-end: var(--pf-edge);
		inline-size: 372px;
	}
	.foot {
		position: absolute;
		z-index: 2;
		inset-block-start: 610px;
		inset-inline-end: var(--pf-edge);
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0 26px;
		padding: 0 18px 0 14px;
		border-radius: 10px;
		background: rgb(5 15 25 / 0.72);
		color: #dbe8ee;
		font-size: 0.84rem;
	}
	.foot nav {
		display: flex;
		gap: 20px;
	}
	.foot a {
		display: flex;
		align-items: center;
		min-block-size: 44px;
		border-block-end: 2px solid transparent;
		color: #c4d5dc;
		font-size: 1rem;
		text-decoration: none;
	}
	.foot a[aria-current] {
		color: #fff;
		border-block-end-color: var(--accent);
	}
	.foot a:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}
	.foot i {
		display: inline-block;
		inline-size: 11px;
		block-size: 11px;
		margin-inline-end: 7px;
		border-radius: 3px;
	}
	.white {
		background: #e3f0f6;
	}
	.orange {
		background: #f08a34;
	}
	.state {
		margin: 0;
		padding-inline: var(--pf-edge);
		color: var(--muted);
	}
	text {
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
	.callout path {
		fill: none;
		stroke: rgb(255 255 255 / 0.7);
	}
	.callout circle {
		fill: #fff;
	}
	@media (max-width: 899px) {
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
			block-size: auto;
			aspect-ratio: 390 / 420;
		}
		/* The pole in the middle of the narrow frame. */
		.layers {
			inline-size: 240%;
			margin-inline-start: -46%;
		}
		.frame::before,
		.callout {
			display: none;
		}
		.foot,
		.hud {
			position: static;
			inline-size: auto;
		}
		.foot {
			margin: 8px var(--pf-edge) 0;
		}
		.hud {
			margin: 12px var(--pf-edge) 0;
		}
		@media (scripting: enabled) {
			.hud.waiting {
				min-block-size: 480px;
			}
			h1 {
				min-block-size: 3.2em;
			}
		}
	}
</style>
