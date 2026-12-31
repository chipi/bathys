<!-- A craft taken apart: the stage, the card of a pressed piece, and under them one line of controls. -->
<script lang="ts">
	import { imageAttrs, STILL_SIZES } from '#lib/pictures.ts';
	import { onMount } from 'svelte';
	import LaidOut from '#lib/components/model/LaidOut.svelte';
	import PartCard from '#lib/components/model/PartCard.svelte';
	import Player from '#lib/components/player/Player.svelte';
	import type { Piece } from '#lib/model/laid.ts';
	import type { Layout } from '#lib/model/scene/apart-parts.ts';
	import type { Pull } from '#lib/model/scene/apart.ts';
	import type { PartView, SceneData } from '#lib/model/types.ts';
	import { model as words } from '#lib/strings/model.ts';

	interface Props {
		modelId: string;
		name: string;
		line: string;
		stages: string[];
		still?: { src: string; alt: string; credit: string };
		parts: PartView[];
		dataHref: string;
	}

	let { modelId, name, line, stages, still, parts, dataHref }: Props = $props();

	const apart = words.apart;
	let phase = $state<'still' | 'loading' | 'ready' | 'failed'>('still');
	let trouble = $state('');
	let expanded = $state(0);
	let layout = $state<Layout>('exploded');
	let moving = $state(false);
	let less = $state(false);
	// A ship's many thin dark fittings are lost on the dark board without a pale rim.
	let afloat = $state(false);
	let rows = $state.raw<{ name: string; pieces: Piece[] }[]>([]);
	let selected = $state<string | null>(null);
	let host = $state<HTMLElement>();
	let stage = $state<HTMLElement>();
	let viewer = $state.raw<Pull>();

	const drawn = $derived(parts.filter((one) => one.modelled));
	const part = $derived(parts.find((one) => one.id === selected));
	const announce = $derived(
		part
			? words.announce(
					part.name,
					drawn.indexOf(part) + 1,
					drawn.length,
					part.how ?? words.confidence[part.confidence],
					part.size,
					part.does
				)
			: ''
	);
	// The stage the craft is in, counted from 0, and the places on the line where each begins.
	const stops = $derived(stages.map((_, index) => (index * 1000) / stages.length));
	const where = $derived(
		expanded <= 0.001
			? apart.assembled
			: expanded >= 0.999
				? apart.full
				: apart.moving(stages[Math.min(stages.length - 1, Math.floor(expanded * stages.length))])
	);

	function fail() {
		viewer?.destroy();
		viewer = undefined;
		phase = 'failed';
		trouble = words.failed;
		selected = null;
	}

	onMount(() => {
		let gone = false;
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
			await new Promise(requestAnimationFrame);
			if (gone) return;
			less = matchMedia('(prefers-reduced-motion: reduce)').matches;
			afloat = !!data.water;
			viewer = scene.createPull(host!, data, {
				reducedMotion: less,
				small: matchMedia('(pointer: coarse), (max-width: 599px), (max-height: 599px)').matches,
				onSelect: (id) => (selected = id),
				onExpand: (e, on) => {
					expanded = e;
					moving = on;
				},
				onFail: fail,
				onReady: () => {
					phase = 'ready';
					// A first look at the thing coming apart, unless motion is reduced.
					if (!less) viewer?.play(1);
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
		// Laid out, the pictures are taken once: the chosen part is marked on its own, not on the craft.
		viewer?.select(layout === 'laid' ? null : selected);
	});

	function close() {
		selected = null;
		stage?.focus();
	}

	function seek(to: number) {
		selected = null;
		expanded = Math.min(1000, Math.max(0, to)) / 1000;
		moving = false;
		viewer?.expand(expanded);
	}

	// To the start of the stage before or after.
	function step(by: -1 | 1) {
		const at = expanded * 1000;
		const next = by > 0 ? stops.find((stop) => stop > at + 1) : stops.findLast((s) => s < at - 1);
		seek(next ?? (by > 0 ? 1000 : 0));
	}

	function toggle() {
		selected = null;
		if (moving) viewer?.play(0);
		else viewer?.play(expanded >= 1 ? -1 : 1);
	}

	function onkeys(event: KeyboardEvent) {
		if (phase !== 'ready' || event.altKey || event.ctrlKey || event.metaKey) return;
		const at = drawn.findIndex((one) => one.id === selected);
		const last = drawn.length - 1;
		const to: Record<string, number> = {
			ArrowRight: at >= last ? 0 : at + 1,
			ArrowDown: at >= last ? 0 : at + 1,
			ArrowLeft: at <= 0 ? last : at - 1,
			ArrowUp: at <= 0 ? last : at - 1,
			Home: 0,
			End: last
		};
		if (!(event.key in to)) return;
		event.preventDefault();
		selected = drawn[to[event.key]].id;
	}

	function arrange(to: Layout) {
		selected = null;
		if (to === 'laid') {
			viewer?.play(0);
			rows = viewer?.pieces() ?? [];
		}
		layout = to;
	}
</script>

<svelte:document
	onkeydown={(event) => {
		if (event.key !== 'Escape' || !selected || event.defaultPrevented) return;
		event.preventDefault();
		close();
	}}
/>

<div class={['mv-view', part && 'mv-with-card', layout === 'laid' && 'mv-laid']}>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div
		class="mv-stage"
		data-state={phase}
		bind:this={stage}
		role={phase === 'ready' ? 'application' : 'group'}
		tabindex={phase === 'ready' ? 0 : undefined}
		aria-label={apart.stageLabel(name)}
		aria-describedby={phase === 'ready' ? 'mv-keys' : undefined}
		onkeydown={onkeys}
	>
		{#if still && phase !== 'ready'}<img
				class="mv-still"
				{...imageAttrs(still.src, STILL_SIZES, true)}
				src={still.src}
				alt={still.alt}
			/>{/if}
		<div class="mv-host" bind:this={host}></div>
		{#if phase === 'ready'}<p class="mv-keys" id="mv-keys">{words.keys}</p>{/if}
	</div>
	{#if layout === 'laid' && viewer}
		<LaidOut
			{rows}
			{parts}
			{selected}
			rim={afloat}
			picture={viewer.picture}
			onselect={(id) => (selected = id)}
		/>
	{/if}
	{#if part}<PartCard {modelId} {part} onclose={close} />{/if}
</div>
<p class="vh" aria-live="polite" data-announce>{announce}</p>

{#if phase === 'ready'}
	<div class="ac">
		{#if layout === 'exploded'}
			<div class="ac-line">
				<Player
					skin="sea"
					time={expanded * 1000}
					length={1000}
					{stops}
					stopNames={stages}
					title={where}
					playing={less ? null : moving}
					live
					names={{
						time: apart.howFar,
						valueText: where,
						previous: apart.previous,
						next: apart.next,
						play: apart.play,
						pause: apart.pause,
						replay: apart.back
					}}
					onstep={step}
					onseek={seek}
					ontoggle={toggle}
				/>
			</div>
		{/if}
		<div class="ac-layouts" role="group" aria-label={apart.layout}>
			{#each ['exploded', 'laid'] as const as one (one)}
				<button type="button" aria-pressed={layout === one} onclick={() => arrange(one)}>
					{apart.layouts[one]}
				</button>
			{/each}
		</div>
	</div>
	<p class="mv-line">{line}</p>
{:else}
	<p class="mv-line" role="status">{phase === 'loading' ? apart.loading : trouble}</p>
{/if}

<style>
	.mv-view {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 12px;
		block-size: clamp(24rem, 100vh - 22rem, 46rem);
		margin-block: 10px;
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
	.mv-still {
		object-fit: contain;
	}
	.mv-host :global(canvas) {
		display: block;
		inline-size: 100%;
		block-size: 100%;
		cursor: grab;
	}
	p {
		margin: 0;
	}
	.mv-keys {
		position: absolute;
		inset-inline: 8px;
		inset-block-start: 8px;
		padding: 6px 10px;
		border-radius: 8px;
		background: var(--drawer-bg);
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
	.mv-line {
		color: var(--muted);
		min-block-size: 1.55em;
	}
	.ac {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0 28px;
	}
	.ac-line {
		flex: 1 1 18rem;
		min-inline-size: 0;
		/* The line's ends stand clear of the column, and the stage's name has a line of its own over it. */
		padding-inline: 2px;
		padding-block-start: 22px;
	}
	/* The laid-out parts run down the page, as tall as they are. */
	.mv-laid {
		block-size: auto;
		align-items: start;
	}
	.mv-laid .mv-stage {
		display: none;
	}
	/* Over the parts and not beside them, so that none moves when a card opens. */
	@media (min-width: 900px) {
		.mv-laid :global(.mv-card) {
			position: fixed;
			inset-inline-end: var(--gutter);
			inset-block-start: 80px;
			inline-size: 21rem;
			max-block-size: calc(100vh - 100px);
			z-index: 140;
			box-shadow: 0 12px 30px rgba(0, 0, 0, 0.5);
		}
	}
	button {
		font: inherit;
		font-size: 0.85rem;
		color: var(--muted);
		background: none;
		border: 0;
		padding: 0;
		min-block-size: 44px;
		cursor: pointer;
	}
	button:hover,
	button[aria-pressed='true'] {
		color: var(--ink);
	}
	button[aria-pressed='true'] {
		text-decoration: underline;
		text-decoration-color: var(--accent);
		text-decoration-thickness: 2px;
		text-underline-offset: 6px;
	}
	.ac-layouts {
		display: flex;
		gap: 18px;
	}
	@media (min-width: 900px) {
		.mv-with-card:not(.mv-laid) {
			grid-template-columns: minmax(0, 1fr) 21rem;
			grid-template-rows: minmax(0, 1fr);
		}
	}
	@media (max-width: 899px) {
		.mv-view {
			block-size: 42vh;
		}
		.mv-view.mv-laid {
			block-size: auto;
		}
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
