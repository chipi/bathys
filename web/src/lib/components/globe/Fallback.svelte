<!-- What stands in the globe's place where it cannot be drawn: why, the day as a flat map where a
     layer is on, and the places by side of the globe. -->
<script lang="ts">
	import { canvasOf, paint } from '#lib/dayfile/paint.ts';
	import { SCALES } from '#lib/dayfile/ramps.ts';
	import type { DayLayer } from '#lib/globe/daylayer.ts';
	import { nearestView, type PlacePoint } from '#lib/globe/labels.ts';
	import type { Problem } from '#lib/globe/start.ts';
	import { VIEWS } from '#lib/globe/views.ts';
	import { globe } from '#lib/strings/index.ts';

	let {
		problem,
		points = [],
		layer,
		onretry,
		ontap
	}: {
		problem: Problem;
		points?: PlacePoint[];
		layer: DayLayer;
		onretry: () => void;
		ontap: (at: { lat: number; lon: number }) => void;
	} = $props();

	// Land in the day's own mask: there is no base map here.
	const LAND = '#6b7280';

	const sides = $derived(
		VIEWS.map(({ id }) => ({
			id,
			places: points
				.filter(({ lon, lat }) => nearestView(lon, lat) === id)
				.sort((a, b) => a.name.localeCompare(b.name))
		})).filter(({ places }) => places.length)
	);

	function draw(canvas: HTMLCanvasElement) {
		if (layer.phase !== 'shown') return;
		const painted = canvasOf(paint(layer.day, layer.variable, { land: LAND }));
		canvas.getContext('2d')!.drawImage(painted, 0, 0);
	}

	// The map is equirectangular, north up, from 180 W.
	function read(e: MouseEvent) {
		const box = (e.currentTarget as HTMLElement).getBoundingClientRect();
		ontap({
			lon: ((e.clientX - box.left) / box.width) * 360 - 180,
			lat: 90 - ((e.clientY - box.top) / box.height) * 180
		});
	}
</script>

<div class="fallback">
	<p class="why">{globe[problem]}</p>
	{#if problem !== 'noWebgl'}
		<button type="button" class="retry" onclick={onretry}>{globe.retry}</button>
	{/if}

	{#if layer.phase === 'shown'}
		<!-- A tap reads a value, as on the globe; the drawing itself says what it is. -->
		<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
		<div
			class="flat"
			role="img"
			aria-label="{SCALES[layer.variable].title}: {globe.flat}"
			onclick={read}
		>
			<canvas width={layer.day.cols} height={layer.day.rows} {@attach draw}></canvas>
		</div>
	{/if}

	<div class="sides">
		{#each sides as { id, places } (id)}
			<section>
				<h2>{globe.views[id]}</h2>
				<ul>
					{#each places as place (place.id)}
						<li><a href={place.href}>{place.name}</a> <span>{place.kindName}</span></li>
					{/each}
				</ul>
			</section>
		{/each}
	</div>
</div>

<style>
	.fallback {
		max-width: 60rem;
		margin-inline: auto;
		padding: 8px 16px 16px;
	}
	.why {
		max-width: 60ch;
	}
	.retry {
		min-height: 44px;
		padding: 0 14px;
		font: 0.9rem var(--text-font);
		color: var(--ink);
		background: none;
		border: 1px solid var(--rule);
		border-radius: var(--radius-ctl, 10px);
		cursor: pointer;
	}
	.flat {
		margin-block: 12px;
	}
	canvas {
		display: block;
		width: 100%;
		height: auto;
	}
	.sides {
		columns: 14rem;
		gap: 24px;
	}
	section {
		break-inside: avoid-column;
	}
	h2 {
		font-size: 1rem;
		margin: 12px 0 4px;
	}
	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	li a {
		display: inline-block;
		padding-block: 4px;
	}
	li span {
		font-size: 0.8rem;
		color: var(--muted);
	}
	@media (max-width: 899px) {
		li a {
			min-height: 44px;
			align-content: center;
		}
	}
</style>
