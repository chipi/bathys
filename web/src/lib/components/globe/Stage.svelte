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

	// `layers` and `time` are the places of later slices; `children` lies over the globe.
	let {
		handle = $bindable(null),
		children,
		layers,
		time
	}: {
		handle?: GlobeHandle | null;
		children?: Snippet;
		layers?: Snippet;
		time?: Snippet;
	} = $props();

	let box = $state<HTMLDivElement>();
	let problem = $state<'noWebgl' | 'failed' | null>(null);
	let view = $state<ViewId>(HOME_VIEW);
	let altitude = $state(HOME_ALTITUDE_KM);
	let credits = $state.raw<Credit[]>([]);
	let mapped = $state(false);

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

	function keys(e: KeyboardEvent) {
		if (e.ctrlKey || e.metaKey || e.altKey) return;
		if (e.key === '+' || e.key === '=') handle?.zoom(2);
		else if (e.key === '-') handle?.zoom(0.5);
		else return;
		e.preventDefault();
	}
</script>

{#snippet wordings()}
	{#each credits as { text, href } (text)}
		{#if href}<a {href} rel="noopener external">{text}</a>{:else}<span>{text}</span>{/if}
	{/each}
{/snippet}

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
	<div class="globe-toolbar" role="group" aria-label={globe.toolbar}>
		<div class="globe-layers" data-place="layers">{@render layers?.()}</div>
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

	<div class="globe-area">
		<div class="globe-frame">
			<!-- An application takes keys itself, which the two rules below do not allow for. -->
			<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
			<div class="g-wrap" role="application" aria-label={globe.stage} tabindex="0" onkeydown={keys}>
				<div class="canvas" bind:this={box}></div>
				{@render children?.()}
			</div>
		</div>
	</div>
	{#if handle && !mapped}<p class="vh">{globe.plain}</p>{/if}

	<div class="globe-time" data-place="time">{@render time?.()}</div>

	<!-- Every wording shows where there is room; on a narrow screen they fold open in place. -->
	<p class={['globe-credit', { foldable: credits.length }]}>
		{globe.credits.render}
		{@render wordings()}
	</p>
	{#if credits.length}
		<details class="globe-credit globe-fold">
			<summary>{globe.credits.render} {globe.credits.sources}</summary>
			<p>{@render wordings()}</p>
		</details>
	{/if}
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
	.globe-layers:empty,
	.globe-time:empty {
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
	.globe-area {
		flex: 1;
		min-height: 0;
		container-type: size;
	}
	/* The globe takes the height of its area. It stands in the middle, and moves aside only as far as
	   the credits in the corner need. */
	.globe-frame {
		height: 100%;
		display: flex;
		justify-content: center;
		align-items: center;
		padding-inline: clamp(0px, 100cqw - var(--credit-w) - 100cqh, var(--credit-w)) var(--credit-w);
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
	.globe-time {
		margin-inline-end: var(--credit-w);
	}
	.globe-credit {
		position: absolute;
		z-index: 2;
		inset-block-end: 8px;
		inset-inline-end: 12px;
		max-width: calc(var(--credit-w) - 20px);
		margin: 0;
		font-size: 0.65rem;
		line-height: 1.35;
		text-align: end;
		color: var(--muted);
		overflow-wrap: anywhere;
	}
	.globe-credit a {
		color: inherit;
	}
	.globe-credit a:hover {
		color: var(--accent);
	}
	.globe-credit > * {
		margin-inline-start: 0.4em;
	}
	.globe-fold {
		display: none;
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
		.globe-area {
			/* The halo reaches past the disc's box and would widen the page. */
			overflow-x: clip;
			flex: none;
			height: min(94vw, 560px);
			margin-block: 12px;
		}
		.globe-frame {
			padding-inline: 0;
		}
		.globe-time {
			margin-inline-end: 0;
		}
		.globe-credit {
			position: static;
			max-width: none;
			padding: 0 16px 8px;
			text-align: center;
		}
		.globe-credit.foldable {
			display: none;
		}
		.globe-fold {
			display: block;
		}
		.globe-fold summary {
			min-height: 44px;
			align-content: center;
			cursor: pointer;
		}
		.globe-fold p {
			margin: 0;
		}
		.globe-fold p > * {
			margin-inline-end: 0.4em;
		}
	}
</style>
