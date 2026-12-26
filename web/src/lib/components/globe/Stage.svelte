<script lang="ts">
	import { onMount, type Snippet } from 'svelte';
	import { loadBase, type Credit } from '#lib/globe/base.ts';
	import type { GlobeHandle } from '#lib/globe/engine.ts';
	import {
		HOME_ALTITUDE_KM,
		HOME_VIEW,
		VIEWS,
		altitudeText,
		type ViewId
	} from '#lib/globe/views.ts';
	import { globe } from '#lib/strings/index.ts';

	// `layers`, `legend` and `time` are places off the globe; `children` lies over it.
	let {
		handle = $bindable(null),
		mapped = $bindable(false),
		ontap,
		legend,
		children,
		layers,
		time
	}: {
		handle?: GlobeHandle | null;
		// Whether base tiles are held; false until they are read.
		mapped?: boolean;
		// A tap or click on the globe that was no drag, in the canvas's own pixels.
		ontap?: (x: number, y: number) => void;
		legend?: Snippet;
		// Given `face`, so that turning to a place presses its view's chip.
		children?: Snippet<[(view: ViewId) => void]>;
		layers?: Snippet;
		time?: Snippet;
	} = $props();

	let box = $state<HTMLDivElement>();
	let problem = $state<'noWebgl' | 'failed' | null>(null);
	let view = $state<ViewId>(HOME_VIEW);
	let altitude = $state(HOME_ALTITUDE_KM);
	let credits = $state.raw<Credit[]>([]);

	onMount(() => {
		if (!document.createElement('canvas').getContext('webgl2')) {
			problem = 'noWebgl';
			return;
		}
		let gone = false;
		let made: GlobeHandle | null = null;
		(async () => {
			const [{ createGlobe }, base] = await Promise.all([
				import('#lib/globe/engine.ts'),
				loadBase()
			]);
			if (gone) return;
			made = createGlobe(box!, base);
			made.onChange(() => (altitude = made!.altitudeKm()));
			credits = base?.credits ?? [];
			mapped = !!base;
			handle = made;
		})().catch((error) => {
			problem = 'failed';
			console.error(error);
		});
		return () => {
			gone = true;
			handle = null;
			made?.destroy();
		};
	});

	function face(id: ViewId) {
		view = id;
		handle?.flyTo(id);
	}

	function reset() {
		view = HOME_VIEW;
		handle?.reset();
	}

	let down: { id: number; x: number; y: number } | null = null;

	function press(e: PointerEvent) {
		// A second finger makes it a pinch, not a tap.
		down = e.isPrimary && e.button === 0 ? { id: e.pointerId, x: e.clientX, y: e.clientY } : null;
	}

	function lift(e: PointerEvent) {
		const from = down;
		down = null;
		if (from?.id !== e.pointerId || Math.hypot(e.clientX - from.x, e.clientY - from.y) > 6) return;
		const rect = box!.getBoundingClientRect();
		ontap?.(e.clientX - rect.left, e.clientY - rect.top);
	}

	function keys(e: KeyboardEvent) {
		if (e.ctrlKey || e.metaKey || e.altKey) return;
		if (e.key === '+' || e.key === '=') handle?.zoom(2);
		else if (e.key === '-') handle?.zoom(0.5);
		else return;
		e.preventDefault();
	}
</script>

{#snippet icon(path: string)}
	<svg viewBox="0 0 24 24" aria-hidden="true"><path d={path} /></svg>
{/snippet}

{#snippet control(name: string, path: string, press: () => void)}
	<button type="button" class="globe-control" aria-label={name} title={name} onclick={press}
		>{@render icon(path)}</button
	>
{/snippet}

{#if problem}
	<p class="globe-problem">{globe[problem]}</p>
{:else}
	<div class="globe-toolbar">
		<div class="globe-layers" data-place="layers">{@render layers?.()}</div>
		<!-- One row on the screen, two groups to a screen reader: the layers, then the view. -->
		<div class="globe-viewing" role="group" aria-label={globe.toolbar}>
			<span class="hud-alt mono" aria-live="polite"
				>{altitudeText(altitude)} <span class="globe-long">· {globe.altitude}</span></span
			>
			<div class="seg globe-views" role="group" aria-label={globe.sides}>
				{#each VIEWS as { id } (id)}
					<button type="button" aria-pressed={view === id} onclick={() => face(id)}
						>{globe.views[id]}</button
					>
				{/each}
			</div>
			<div class="globe-controls" role="group" aria-label={globe.viewControls}>
				{@render control(globe.controls.zoomIn, 'M12 6v12M6 12h12', () => handle?.zoom(2))}
				{@render control(globe.controls.zoomOut, 'M6 12h12', () => handle?.zoom(0.5))}
				{@render control(globe.controls.reset, 'M5 12a7 7 0 1 0 2-5M5 4v4h4', reset)}
				{@render control(globe.controls.northUp, 'M12 3l3 9-3-2-3 2 3-9Zm0 18v-6', () =>
					handle?.northUp()
				)}
			</div>
		</div>
	</div>

	<div class="globe-body">
		<div class="globe-area">
			<div class="globe-frame">
				<!-- An application takes keys itself, which the two rules below do not allow for. -->
				<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
				<div
					class="g-wrap"
					role="application"
					aria-label={globe.stage}
					tabindex="0"
					onkeydown={keys}
				>
					<div
						class="canvas"
						role="presentation"
						bind:this={box}
						onpointerdown={press}
						onpointerup={lift}
						onpointercancel={() => (down = null)}
					></div>
					{@render children?.(face)}
				</div>
			</div>
		</div>
		<div class="globe-time" data-place="time">{@render time?.()}</div>
		<div class="globe-legend" data-place="legend">{@render legend?.()}</div>
	</div>
	{#if handle && !mapped}<p class="vh">{globe.plain}</p>{/if}

	<!-- One line of names along the foot; each leads to its provider's full wording. -->
	<p class="globe-credit">
		{#each credits as { text, href } (text)}
			<span
				><a {href} rel={href.startsWith('http') ? 'noopener external' : undefined}>{text}</a></span
			>
		{/each}
		<span><a href="/data#map-cesium">{globe.credits.names.cesium}</a></span>
	</p>
{/if}

<style>
	.globe-toolbar {
		position: relative;
		z-index: 2;
		display: flex;
		justify-content: center;
		align-items: center;
		gap: 16px;
		padding: 10px 16px;
	}
	.globe-viewing {
		display: contents;
	}
	.globe-layers:empty {
		display: none;
	}
	.hud-alt {
		/* The widest read-out, so that the row does not shift as the height changes. */
		min-width: 27ch;
		white-space: nowrap;
	}
	.globe-views {
		flex-wrap: nowrap;
		min-width: 0;
		overflow-x: auto;
		/* Room for the focus outline inside the scrolling box. */
		padding: 5px;
		scroll-padding: 5px;
	}
	.globe-views button {
		flex: none;
	}
	.globe-controls {
		display: flex;
		gap: 2px;
	}
	.globe-control {
		width: 40px;
		height: 40px;
		display: grid;
		place-items: center;
		background: none;
		border: 0;
		color: var(--ink);
		cursor: pointer;
		border-radius: var(--radius-ctl, 999px);
	}
	.globe-control svg {
		width: 18px;
		height: 18px;
		stroke: currentColor;
		fill: none;
		stroke-width: 1.6;
	}
	/* The legend's column, and beside it the globe with the time bar under it. */
	.globe-body {
		flex: 1;
		min-height: 0;
		display: grid;
		grid-template-columns: var(--legend-w) minmax(0, 1fr);
		grid-template-rows: minmax(0, 1fr) auto;
	}
	.globe-area {
		grid-area: 1 / 2;
		min-width: 0;
		min-height: 0;
		container-type: size;
	}
	/* Kept while empty, for the same reason as the legend's column. */
	.globe-time {
		grid-area: 2 / 2;
		/* Above the halo, which reaches past the globe's box and would take the press. */
		position: relative;
		z-index: 2;
		min-height: 48px;
		padding-inline: 8px var(--legend-w);
	}
	/* The legend's column is kept while empty, so that the globe does not move when a layer is
	   switched on. */
	.globe-legend {
		grid-area: 1 / 1 / span 2;
		min-height: 0;
		overflow-y: auto;
		padding: 4px 16px 12px;
	}
	/* The globe takes the height of its area and stands in the middle of the screen: the room the
	   legend's column takes on one side is left on the other, as far as there is room. */
	.globe-frame {
		height: 100%;
		display: flex;
		justify-content: center;
		align-items: center;
		padding-inline: 0 clamp(0px, 100cqw - 100cqh, var(--legend-w));
	}
	.g-wrap {
		width: min(100%, 100cqh);
		height: auto;
		margin: 0;
	}
	.canvas {
		position: absolute;
		inset: 0;
		/* The mock-up's disc: the halo lies around it, and a zoomed render stays inside it. */
		clip-path: circle(44.4% at 50% 50%);
		touch-action: none;
	}
	.globe-problem {
		max-width: 36ch;
		margin: auto;
		padding: 0 var(--gutter);
		text-align: center;
	}
	.globe-credit {
		margin: 0;
		padding: 2px 12px 6px;
		font-size: 0.6rem;
		line-height: 1.5;
		text-align: center;
		color: var(--muted);
	}
	.globe-credit a {
		color: inherit;
	}
	.globe-credit a:hover {
		color: var(--accent);
	}
	/* A box each, so that the line may break between two names and never inside one. */
	.globe-credit span {
		display: inline-block;
		white-space: nowrap;
	}
	.globe-credit span + span::before {
		content: '·';
		margin-inline: 0.5em;
	}
	/* The layer switches join the one row only where all of it fits. */
	@media (max-width: 1439px) {
		.globe-long {
			display: none;
		}
		.hud-alt {
			min-width: 9ch;
		}
	}
	@media (max-width: 1279px) {
		.globe-toolbar {
			flex-wrap: wrap;
			row-gap: 4px;
		}
		.globe-layers {
			flex-basis: 100%;
			display: flex;
			justify-content: center;
		}
		.globe-layers:empty {
			display: none;
		}
	}
	@media (max-width: 1099px) {
		.globe-long {
			display: none;
		}
		.hud-alt {
			min-width: 9ch;
		}
		.globe-toolbar {
			gap: 8px;
		}
	}
	@media (max-width: 899px) {
		/* Two rows: the height and the views, which scroll sideways, then the four controls. */
		.globe-toolbar {
			flex-wrap: wrap;
			row-gap: 0;
			padding: 6px 10px;
		}
		.globe-views {
			flex: 1 1 0;
		}
		.globe-views button {
			min-height: 44px;
		}
		.globe-controls {
			flex-basis: 100%;
			justify-content: flex-end;
		}
		.globe-control {
			width: 44px;
			height: 44px;
		}
		/* The globe's box, smaller where the screen is low. */
		.globe-body {
			--globe: min(94vw, 560px, max(280px, 100dvh - 370px));
		}
		/* A low screen gives the time bar its room from the globe, and not from under the bottom bar. */
		.globe-body:has(.globe-time > :global(*)) {
			--globe: min(94vw, 560px, max(280px, 100dvh - 462px));
		}
		/* As much above the globe's space as below it, where the names lie, so that the globe is in
		   the middle of what is between the toolbar and the foot. */
		.globe-body {
			display: flex;
			flex: 1 0 auto;
			flex-direction: column;
			margin-block: var(--foot);
		}
		/* Below the first screen, which the globe and the time bar keep: scrolled to, and never
		   moving the globe. */
		.globe-legend {
			position: absolute;
			inset-inline: 0;
			inset-block-start: 100%;
			max-width: 30rem;
			margin-inline: auto;
		}
		.globe-legend:not(:has(*)),
		.globe-time:not(:has(*)) {
			display: none;
		}
		.globe-layers {
			flex-basis: 100%;
		}
		.globe-area {
			/* The halo reaches past the disc's box and would widen the page. */
			overflow-x: clip;
			flex: 1 0 auto;
			min-height: var(--globe);
			/* The frame stretches: a share of a height that flexing sets is not a height to it. */
			display: flex;
			flex-direction: column;
		}
		.globe-frame {
			flex: 1;
			height: auto;
			flex-direction: column;
			padding-inline: 0;
		}
		/* By the width, which is what limits it here; the area is never lower than this. */
		.g-wrap {
			width: var(--globe);
		}
		.globe-time {
			min-height: 0;
			padding-inline: 8px;
			/* The credit's two lines stand a little higher than the room kept for them. */
			margin-block-end: 4px;
		}
		.globe-credit {
			position: absolute;
			inset-inline: 0;
			inset-block-end: 0;
		}
	}
</style>
