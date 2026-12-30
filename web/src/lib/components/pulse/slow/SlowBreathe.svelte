<!-- Where the sea can hardly breathe: the oxygen at 400 m, painted when a reader comes to it. -->
<script lang="ts">
	import { slow as words } from '#lib/strings/pulse-slow.ts';
	import { colourOf, paintMap, PALETTES } from './paint.ts';
	import type { Arrays, SlicesData } from './slow.ts';
	import { nearest } from './words.ts';

	let {
		data,
		relief,
		failed = false,
		onnear
	}: { data: SlicesData; relief: Arrays | null; failed?: boolean; onnear: () => void } = $props();

	let canvas = $state<HTMLCanvasElement>();
	const watch = (node: HTMLElement) => {
		const seen = new IntersectionObserver(
			(entries) => {
				if (entries.some((e) => e.isIntersecting)) {
					seen.disconnect();
					onnear();
				}
			},
			{ rootMargin: '300px' }
		);
		seen.observe(node);
		return () => seen.disconnect();
	};

	$effect(() => {
		if (!canvas || !relief) return;
		const [rows, cols] = data.layers.relief[0].shape;
		const map = paintMap(relief.height, rows, cols, 1440, (lat, lon) => {
			const j = Math.min(178.999, Math.max(0, lat + 89.5));
			const i = (((lon + 179.5) % 360) + 360) % 360;
			const [a, b] = [Math.floor(j), Math.floor(i)];
			const [v, u] = [j - a, i - b];
			const at = (y: number, x: number) => relief.oxygen[y * 360 + (x % 360)];
			const byte =
				(at(a, b) * (1 - u) + at(a, b + 1) * u) * (1 - v) +
				(at(a + 1, b) * (1 - u) + at(a + 1, b + 1) * u) * v;
			return colourOf(PALETTES.oxygen, byte * data.encode.oxygen.step);
		});
		canvas.width = map.width;
		canvas.height = map.height;
		canvas.getContext('2d')!.putImageData(new ImageData(map.data, map.width, map.height), 0, 0);
	});

	const share = $derived(nearest(data['low-share-400'], words.shares));
	const legend = $derived(
		[340, 100, 10].map((v, i) => ({
			colour: `rgb(${colourOf(PALETTES.oxygen, v).map(Math.round).join(' ')})`,
			label: words.legend.oxygen[i]
		}))
	);
</script>

<section aria-labelledby="ps-breathe" {@attach watch}>
	<div class="head">
		<h2 id="ps-breathe">{words.breathe.title}</h2>
		<p>{words.breathe.text(share)}</p>
	</div>
	<div class="map">
		{#if !relief}
			<p class="wait" role="status">{failed ? words.breathe.failed : words.breathe.drawing}</p>
		{/if}
		<div role="img" aria-label={words.breathe.alt}>
			<canvas bind:this={canvas} width="1440" height="584"></canvas>
		</div>
		<ul>
			{#each legend as item (item.label)}<li>
					<i style:background={item.colour}></i>{item.label}
				</li>{/each}
		</ul>
	</div>
</section>

<style>
	section {
		color: #fff;
	}
	.head {
		padding: 44px var(--pf-edge) 24px;
	}
	h2 {
		margin: 0 0 8px;
		font-size: 2rem;
		font-weight: 300;
	}
	p {
		max-inline-size: 74ch;
		margin: 0;
		color: #cfe3ee;
	}
	.map {
		position: relative;
	}
	.wait {
		position: absolute;
		inset-block-start: 45%;
		inset-inline: 0;
		margin: 0;
		text-align: center;
	}
	canvas {
		display: block;
		inline-size: 100%;
		aspect-ratio: 360 / 146;
		background: #0b2a44;
	}
	ul {
		position: absolute;
		inset-block-end: 20px;
		inset-inline-end: 28px;
		display: flex;
		gap: 26px;
		margin: 0;
		padding: 6px 18px 6px 14px;
		border-radius: 10px;
		background: rgb(6 38 70 / 0.82);
		list-style: none;
		font-size: 0.84rem;
	}
	i {
		border: 1px solid rgb(255 255 255 / 0.55);
		display: inline-block;
		inline-size: 11px;
		block-size: 11px;
		margin-inline-end: 7px;
		border-radius: 3px;
	}
	@media (max-width: 599px) {
		ul {
			position: static;
			flex-wrap: wrap;
			gap: 14px;
			padding: 10px var(--pf-edge);
			border-radius: 0;
		}
	}
</style>
