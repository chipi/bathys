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

	let { handle = $bindable(null), children }: { handle?: GlobeHandle | null; children?: Snippet } =
		$props();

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

<div class="g-stage">
	{#if problem}
		<p class="problem">{globe[problem]}</p>
	{:else}
		<!-- An application takes keys itself, which the two rules below do not allow for. -->
		<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
		<div class="g-wrap" role="application" aria-label={globe.stage} tabindex="0" onkeydown={keys}>
			<div class="canvas" bind:this={box}></div>
			{@render children?.()}
		</div>
		<div class="seg hl-sides" role="group" aria-label={globe.sides}>
			{#each VIEWS as { id } (id)}
				<button type="button" aria-pressed={view === id} onclick={() => face(id)}
					>{globe.views[id]}</button
				>
			{/each}
		</div>
		<p class="credit">
			{globe.credits.render}
			{#each credits as { text, href } (text)}
				{#if href}<a {href} rel="noopener external">{text}</a>{:else}<span>{text}</span>{/if}
			{/each}
		</p>
		{#if handle && !mapped}<p class="vh">{globe.plain}</p>{/if}
	{/if}
</div>

{#if !problem}
	<div class="hud hud-top">
		<span class="hud-alt mono" aria-live="polite"
			>{altitudeText(altitude)} <span class="hud-long">· {globe.altitude}</span></span
		>
	</div>

	<div class="hud hud-ctl" role="group" aria-label={globe.viewControls}>
		<button
			type="button"
			aria-label={globe.controls.zoomIn}
			title={globe.controls.zoomIn}
			onclick={() => handle?.zoom(2)}
			><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6v12M6 12h12" /></svg></button
		>
		<button
			type="button"
			aria-label={globe.controls.zoomOut}
			title={globe.controls.zoomOut}
			onclick={() => handle?.zoom(0.5)}
			><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12" /></svg></button
		>
		<button
			type="button"
			aria-label={globe.controls.reset}
			title={globe.controls.reset}
			onclick={reset}
			><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12a7 7 0 1 0 2-5M5 4v4h4" /></svg
			></button
		>
		<button
			type="button"
			aria-label={globe.controls.northUp}
			title={globe.controls.northUp}
			onclick={() => handle?.northUp()}
			><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l3 9-3-2-3 2 3-9Zm0 18v-6" /></svg
			></button
		>
	</div>
{/if}

<style>
	.canvas {
		position: absolute;
		inset: 0;
		/* The mock-up's disc: the halo lies around it, and a zoomed render stays inside it. */
		clip-path: circle(44.4% at 50% 50%);
		touch-action: none;
	}
	.problem {
		max-width: 36ch;
		padding: 0 var(--gutter);
		text-align: center;
	}
	/* The providers' wordings are too long to lie inside the disc's box, so they take the stage's foot. */
	.credit {
		position: absolute;
		z-index: 2;
		bottom: 8px;
		left: 50%;
		transform: translateX(-50%);
		width: min(110ch, calc(100% - 32px));
		margin: 0;
		font-size: 0.75rem;
		line-height: 1.3;
		text-align: center;
		color: var(--muted);
		overflow-wrap: anywhere;
	}
	.credit > * {
		margin-inline-start: 0.4em;
	}
	/* One row where it fits: placed from the middle, the group would otherwise wrap at half width. */
	.g-stage > .hl-sides {
		justify-content: center;
		width: max-content;
		max-width: calc(100% - 16px);
	}
	@media (max-width: 899px) {
		.g-stage {
			flex-direction: column;
			gap: 8px;
		}
		.credit {
			position: static;
			transform: none;
		}
		.hud-ctl button {
			width: 44px;
			height: 44px;
		}
		.g-stage > .hl-sides button {
			min-height: 44px;
		}
	}
	@media (max-width: 699px) {
		.g-stage {
			/* Room for the two rows of side buttons at the foot of the stage. */
			padding-bottom: 112px;
		}
		.g-stage > .hl-sides {
			flex-wrap: wrap;
			border-radius: 22px;
		}
	}
</style>
