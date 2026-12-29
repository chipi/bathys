<script lang="ts">
	import { onMount, type Snippet } from 'svelte';
	import { CONFIDENCE_COLOURS } from '#lib/model/confidence.ts';
	import type { Viewer } from '#lib/model/scene/index.ts';
	import type { Confidence, SceneData } from '#lib/model/types.ts';
	import { model as words } from '#lib/strings/model.ts';

	interface Props {
		name: string;
		line: string;
		still?: { src: string; alt: string; credit: string };
		dataHref: string;
		presets: { id: string; label: string }[];
		legend: { confidence: Confidence; parts: number }[];
		selected: string | null;
		// True while the model is drawn.
		ready?: boolean;
		// The card of the chosen part.
		card?: Snippet;
		// Every part's id, in the order the keyboard steps through them.
		order: string[];
		// What is read out when a part is chosen.
		announce: string;
		onclose: () => void;
	}

	let {
		name,
		line,
		still,
		dataHref,
		presets,
		legend,
		selected = $bindable(),
		ready = $bindable(false),
		card,
		order,
		announce,
		onclose
	}: Props = $props();

	let phase = $state<'still' | 'loading' | 'ready' | 'failed'>('still');
	let trouble = $state('');
	let tint = $state(false);
	let preset = $state<string>();
	let host = $state<HTMLElement>();
	let stage = $state<HTMLElement>();
	let viewer = $state.raw<Viewer>();

	function fail() {
		viewer?.destroy();
		viewer = undefined;
		phase = 'failed';
		trouble = words.failed;
		selected = null;
	}

	onMount(() => {
		let gone = false;
		// Asked before anything is fetched: with no WebGL 2 the viewer's code is never requested.
		const probe = document.createElement('canvas').getContext('webgl2');
		if (!probe) {
			trouble = words.noWebgl;
			return;
		}
		probe.getExtension('WEBGL_lose_context')?.loseContext();
		phase = 'loading';
		const start = async () => {
			const [data, scene] = await Promise.all([
				fetch(dataHref).then((response) => {
					if (!response.ok) throw new Error(`${dataHref}: ${response.status}`);
					return response.json() as Promise<SceneData>;
				}),
				import('#lib/model/scene/index.ts')
			]);
			// One frame, so that the line saying the model is being built is on the screen.
			await new Promise(requestAnimationFrame);
			if (gone) return;
			viewer = scene.createViewer(host!, data, {
				reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
				small: matchMedia('(pointer: coarse), (max-width: 599px), (max-height: 599px)').matches,
				onSelect: (id) => (selected = id),
				onFail: fail,
				onReady: () => {
					preset = presets[0]?.id;
					phase = 'ready';
				}
			});
		};
		start().catch((error: unknown) => {
			if (gone) return;
			console.warn(error);
			fail();
		});
		return () => {
			gone = true;
			viewer?.destroy();
		};
	});

	$effect(() => {
		ready = phase === 'ready';
	});
	$effect(() => {
		viewer?.select(selected);
	});
	$effect(() => {
		viewer?.tint(tint);
	});

	export function focus() {
		stage?.focus();
	}

	function onkeys(event: KeyboardEvent) {
		if (phase !== 'ready' || event.altKey || event.ctrlKey || event.metaKey) return;
		const at = order.indexOf(selected ?? '');
		const last = order.length - 1;
		const next = at >= last ? 0 : at + 1;
		const previous = at <= 0 ? last : at - 1;
		const to: Record<string, number> = {
			ArrowRight: next,
			ArrowDown: next,
			ArrowLeft: previous,
			ArrowUp: previous,
			Home: 0,
			End: last
		};
		if (!(event.key in to)) return;
		event.preventDefault();
		selected = order[to[event.key]];
	}

	function show(id: string) {
		preset = id;
		selected = null;
		viewer?.preset(id);
	}
</script>

<svelte:document
	onkeydown={(event) => {
		if (event.key !== 'Escape' || !selected || event.defaultPrevented) return;
		event.preventDefault();
		onclose();
	}}
/>

<div class="mv-area">
	<div class={['mv-view', card && 'mv-with-card']}>
		<!-- Once drawn, the stage takes the keys that step through its parts. -->
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<div
			class="mv-stage"
			data-state={phase}
			bind:this={stage}
			role={phase === 'ready' ? 'application' : 'group'}
			tabindex={phase === 'ready' ? 0 : undefined}
			aria-label={words.stageLabel(name)}
			aria-describedby={phase === 'ready' ? 'mv-keys' : undefined}
			onkeydown={onkeys}
		>
			{#if still}
				<img class="mv-still" src={still.src} alt={still.alt} />
			{/if}
			<div class="mv-host" bind:this={host}></div>
			<!-- Read out as the stage's description; seen only by a reader who came by keyboard. -->
			{#if phase === 'ready'}<p class="mv-keys" id="mv-keys">{words.keys}</p>{/if}
		</div>
		{@render card?.()}
	</div>
	<p class="vh" aria-live="polite" data-announce>{announce}</p>

	<p class="mv-state" role="status">
		{#if phase === 'loading'}{words.loading}{:else if phase === 'ready'}{line}{:else}{trouble}{/if}
	</p>

	{#if phase === 'ready'}
		<div class="mv-bar">
			<div role="group" aria-label={words.camera}>
				{#each presets as one (one.id)}
					<button type="button" aria-pressed={preset === one.id} onclick={() => show(one.id)}>
						{one.label}
					</button>
				{/each}
			</div>
			<button type="button" class="mv-tint" aria-pressed={tint} onclick={() => (tint = !tint)}>
				{words.tint}
			</button>
		</div>
		{#if tint}
			<ul class="mv-legend" aria-label={words.legend}>
				{#each legend as entry (entry.confidence)}
					<li>
						<span style:background={CONFIDENCE_COLOURS[entry.confidence]}></span>
						{words.legendCount(words.confidence[entry.confidence], entry.parts)}
					</li>
				{/each}
			</ul>
		{/if}
	{:else if still}
		<p class="stamp mv-credit">{still.credit}</p>
	{/if}
</div>

<style>
	.mv-area {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 10px;
		scroll-margin-block-start: 80px;
	}
	.mv-view {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 12px;
		/* The head of the page stands above: the whole craft is in the first screen. */
		block-size: clamp(24rem, 100vh - 22rem, 46rem);
	}
	.mv-stage {
		position: relative;
		min-block-size: 0;
		border-radius: var(--radius-img);
		overflow: hidden;
		background: radial-gradient(120% 90% at 50% 38%, #2b2f35 0%, #17191e 55%, #0c0d10 100%);
	}
	.mv-still,
	.mv-host {
		position: absolute;
		inset: 0;
		inline-size: 100%;
		block-size: 100%;
	}
	/* The still is the first view with no ground of its own, square: fitted whole, the craft stands
	   where the model then draws it, on a stage of any shape. */
	.mv-still {
		object-fit: contain;
	}
	.mv-host :global(canvas) {
		display: block;
		inline-size: 100%;
		block-size: 100%;
		cursor: grab;
	}
	.mv-stage[data-state='ready'] .mv-still {
		visibility: hidden;
	}
	p {
		margin: 0;
	}
	.mv-state {
		color: var(--muted);
		min-block-size: 1.55em;
	}
	.mv-keys {
		position: absolute;
		inset-inline: 8px;
		inset-block-start: 8px;
		padding: 6px 10px;
		border-radius: 8px;
		background: var(--drawer-bg);
		color: var(--ink);
		font-size: 0.8rem;
		pointer-events: none;
	}
	.mv-stage:not(:focus-visible) .mv-keys {
		inline-size: 1px;
		block-size: 1px;
		padding: 0;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
	.mv-credit {
		color: var(--muted);
		font-size: 0.75rem;
	}
	.mv-bar,
	.mv-bar > div {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}
	.mv-bar {
		justify-content: space-between;
	}
	button {
		font: inherit;
		font-size: 0.85rem;
		color: var(--ink);
		background: transparent;
		border: 1px solid var(--rule);
		border-radius: 999px;
		padding: 6px 14px;
		min-block-size: 44px;
		cursor: pointer;
	}
	button[aria-pressed='true'] {
		background: var(--ink);
		border-color: var(--ink);
		color: var(--bg);
	}
	/* A working view of the model, offered quietly. */
	.mv-tint {
		border-color: transparent;
		color: var(--muted);
		text-decoration: underline;
		text-underline-offset: 3px;
	}
	.mv-tint[aria-pressed='true'] {
		background: transparent;
		border-color: var(--rule);
		color: var(--ink);
	}
	.mv-legend {
		display: flex;
		flex-wrap: wrap;
		gap: 6px 18px;
		margin: 0;
		padding: 0;
		list-style: none;
		font-size: 0.85rem;
	}
	.mv-legend span {
		display: inline-block;
		inline-size: 11px;
		block-size: 11px;
		margin-inline-end: 6px;
	}
	@media (min-width: 900px) {
		.mv-with-card {
			grid-template-columns: minmax(0, 1fr) 21rem;
			grid-template-rows: minmax(0, 1fr);
		}
	}
	@media (max-width: 899px) {
		.mv-view {
			block-size: 56vh;
		}
		/* The card is a sheet above the bottom bar. */
		.mv-view :global(.mv-card) {
			position: fixed;
			inset-inline: 8px;
			inset-block-end: calc(68px + env(safe-area-inset-bottom));
			z-index: 140;
			max-block-size: 40vh;
			box-shadow: 0 -12px 30px rgba(0, 0, 0, 0.5);
		}
	}
</style>
