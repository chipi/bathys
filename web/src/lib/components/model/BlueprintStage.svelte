<!-- The drawing: the canvas with its lines, the dimensions written over it, and a row of views. -->
<script lang="ts">
	import { imageAttrs, STILL_SIZES } from '#lib/pictures.ts';
	import { onMount } from 'svelte';
	import PartCard from '#lib/components/model/PartCard.svelte';
	import type { Blueprint } from '#lib/model/scene/blueprint.ts';
	import { NARROW, shape, type Mark, type Shown } from '#lib/model/sheet.ts';
	import type { BlueprintScene, PartView, SceneData, ViewKey } from '#lib/model/types.ts';
	import { model as words } from '#lib/strings/model.ts';

	interface Props {
		modelId: string;
		name: string;
		still?: { src: string; alt: string };
		parts: PartView[];
		dataHref: string;
	}

	let { modelId, name, still, parts, dataHref }: Props = $props();

	const bp = words.blueprintView;
	let phase = $state<'still' | 'loading' | 'ready' | 'failed'>('still');
	let trouble = $state('');
	let plan = $state.raw<BlueprintScene>();
	let shown = $state<Shown>('sheet');
	let cut = $state(false);
	let selected = $state<string | null>(null);
	let width = $state(0);
	let drawn = $state.raw<{ marks: Mark; width: number; height: number; metre: number }>();
	let host = $state<HTMLElement>();
	let viewer = $state.raw<Blueprint>();

	const part = $derived(parts.find((one) => one.id === selected));
	const ratio = $derived(plan && width ? shape(plan.views, shown, width) : 0.6);
	const choices = $derived<Shown[]>(['sheet', ...(Object.keys(plan?.views ?? {}) as ViewKey[])]);
	const bar = $derived.by(() => {
		if (!drawn) return undefined;
		const metre = drawn.metre;
		const metres = [5, 2, 1, 0.5, 0.2].find((m) => m * metre <= 140) ?? 0.1;
		return { metres, pixels: metres * metre };
	});

	// The rectangle before a text takes its size, and again when the words change.
	const ground = (words: string) => (node: SVGTextElement) => {
		if (!words) return;
		const { x, y, width: w, height: h } = node.getBBox();
		const rect = node.previousElementSibling!;
		for (const [key, value] of Object.entries({
			x: x - 3,
			y: y - 3,
			width: w + 6,
			height: h + 5
		})) {
			rect.setAttribute(key, String(value));
		}
	};

	function fail() {
		viewer?.destroy();
		viewer = undefined;
		phase = 'failed';
		trouble = words.failed;
	}

	function look(view: Shown) {
		shown = view;
		viewer?.show(view);
	}

	function mark(id: string | null) {
		selected = id;
		viewer?.select(id);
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
			plan = data.blueprint;
			viewer = scene.createBlueprint(host!, data, {
				sliced: true,
				onFail: fail,
				onSelect: mark,
				onDraw: (marks, w, h, metre) => {
					drawn = { marks, width: w, height: h, metre };
					phase = 'ready';
				}
			});
			if (matchMedia(`(max-width: ${NARROW - 1}px)`).matches) look(data.blueprint!.phone_view);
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
</script>

<svelte:document
	onkeydown={(event) => {
		if (event.key === 'Escape' && selected) mark(null);
	}}
/>

{#if phase === 'ready' && plan}
	<div class="bp-row">
		<div role="group" aria-label={bp.views}>
			{#each choices as one (one)}
				<button type="button" aria-pressed={shown === one} onclick={() => look(one)}>
					{one === 'sheet' ? bp.sheet : plan.views[one].title}
				</button>
			{/each}
		</div>
		{#if plan.sections.length}
			<button
				type="button"
				aria-pressed={cut}
				onclick={() => {
					cut = !cut;
					viewer?.cut(cut);
				}}
			>
				{bp.cut}
			</button>
		{/if}
	</div>
{/if}

<div
	class="mv-stage"
	data-state={phase}
	role="group"
	aria-label={bp.stageLabel(name)}
	bind:clientWidth={width}
	style:aspect-ratio={phase === 'ready' ? `1 / ${ratio}` : '2 / 1'}
>
	{#if still && phase !== 'ready'}<img
			class="mv-still"
			{...imageAttrs(still.src, STILL_SIZES, true)}
			src={still.src}
			alt={still.alt}
		/>{/if}
	<div class="mv-host" bind:this={host}></div>
	{#if drawn}
		<svg viewBox="0 0 {drawn.width} {drawn.height}" aria-hidden="true">
			{#each drawn.marks.lines as line, index (index)}
				<line class={{ thin: line.thin }} x1={line.x1} y1={line.y1} x2={line.x2} y2={line.y2} />
			{/each}
			{#each drawn.marks.heads as head, index (index)}
				<path d={head} />
			{/each}
			{#each drawn.marks.dots as [x, y], index (index)}
				<circle cx={x} cy={y} r="2" />
			{/each}
			{#each drawn.marks.titles as title (title.text)}
				<text class="bp-title" x={title.x} y={title.y}>{title.text}</text>
			{/each}
			{#each drawn.marks.words as word, index (index)}
				<g transform="translate({word.x} {word.y}) rotate({word.turned ? -90 : 0})">
					<!-- A ground of the paper's colour, so that no line of the craft runs through the words. -->
					<rect />
					<text {@attach ground(word.text)} text-anchor="middle"
						>{word.text}<tspan class="bp-ref" dy="-4"> {word.ref ?? ''}</tspan></text
					>
				</g>
			{/each}
		</svg>
	{/if}
</div>
{#if bar}
	<p class="bp-scale">
		<span style:inline-size="{bar.pixels}px"></span>{bp.metres(bar.metres)}
	</p>
{/if}
{#if drawn?.marks.rooms.length}
	<ol class="bp-rooms">
		{#each drawn.marks.rooms as room (room)}<li>{room}</li>{/each}
	</ol>
{/if}
{#if part}<div class="bp-card"><PartCard {modelId} {part} onclose={() => mark(null)} /></div>{/if}
{#if phase !== 'ready'}
	<p class="bp-state" role="status">{phase === 'loading' ? bp.loading : trouble}</p>
{/if}

<style>
	.bp-row,
	.bp-row > div {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0 18px;
	}
	.bp-row > div {
		justify-content: flex-start;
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
	.mv-stage {
		position: relative;
		max-block-size: 80vh;
		inline-size: 100%;
		border-radius: var(--radius-img);
		overflow: hidden;
		background: #06121b;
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
		cursor: crosshair;
		touch-action: pan-y;
	}
	svg {
		position: absolute;
		inset: 0;
		inline-size: 100%;
		block-size: 100%;
		pointer-events: none;
	}
	line {
		stroke: #cfeef8;
		stroke-width: 1;
	}
	line.thin {
		stroke-opacity: 0.55;
	}
	path,
	circle {
		fill: #cfeef8;
	}
	text {
		fill: #cfeef8;
		font-size: 11px;
		paint-order: stroke;
		stroke: #06121b;
		stroke-width: 3px;
	}
	rect {
		fill: #06121b;
	}
	.bp-title {
		fill: #9cc3d2;
		font-size: 12px;
	}
	.bp-ref {
		font-size: 8px;
		fill: #9cc3d2;
	}
	.bp-scale {
		display: flex;
		justify-content: flex-end;
		align-items: center;
		gap: 8px;
		margin: 6px 0 0;
		font-size: 0.75rem;
		color: #9cc3d2;
	}
	.bp-scale span {
		block-size: 7px;
		border: 1px solid #9cc3d2;
		border-block-start: 0;
	}
	.bp-rooms {
		columns: 2;
		margin: 8px 0 0;
		padding-inline-start: 1.6em;
		font-size: 0.8rem;
		color: var(--muted);
	}
	.bp-state {
		color: var(--muted);
	}
	.bp-card {
		position: fixed;
		display: grid;
		z-index: 140;
		inset-inline: 8px;
		inset-block-end: calc(68px + env(safe-area-inset-bottom));
		max-block-size: 40vh;
	}
	@media (min-width: 900px) {
		.bp-card {
			inset-inline: auto var(--gutter);
			inset-block: 80px auto;
			inline-size: 21rem;
			max-block-size: calc(100vh - 100px);
		}
	}
</style>
