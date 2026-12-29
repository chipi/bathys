<!-- How a craft works: the model on its stage, the words of one step beside it, and the steps as the
shared player's line. With no model drawn the page holds every step in words. -->
<script lang="ts">
	import { imageAttrs, STILL_SIZES } from '#lib/pictures.ts';
	import { onMount } from 'svelte';
	import Player from '#lib/components/player/Player.svelte';
	import { modelSourcesAddress, sourceAnchor } from '#lib/address.ts';
	import type { How } from '#lib/model/scene/how.ts';
	import type { Cited, SceneData } from '#lib/model/types.ts';
	import { model as words } from '#lib/strings/model.ts';

	interface Step {
		title: string;
		text: string[];
		times?: { time: string; what: string }[];
		sourceLine?: string;
		label?: string;
		note?: string;
		figure?: { view_box: string; svg: string; aria: string; caption: string };
		sources: Cited[];
	}

	interface Props {
		modelId: string;
		name: string;
		steps: Step[];
		// The full depth in feet, where the steps go down with the craft.
		full?: number;
		still?: { src: string; alt: string };
		dataHref: string;
	}

	let { modelId, name, steps, full, still, dataHref }: Props = $props();

	const how = words.howView;
	const number = new Intl.NumberFormat('en-GB');
	let phase = $state<'still' | 'loading' | 'ready' | 'failed'>('still');
	let trouble = $state('');
	let at = $state(0);
	let share = $state(0);
	let host = $state<HTMLElement>();
	let viewer = $state.raw<How>();

	// A figure is shown only where the sources give one for that moment.
	const feet = $derived(Math.round((share * (full ?? 0)) / 10) * 10);
	const depth = $derived(share > 0.999 ? (full ?? 0) : feet);
	const where = $derived(
		steps[at].label ??
			(share < 0.001
				? how.surface
				: how.about(number.format(Math.round((depth * 0.3048) / 10) * 10), number.format(depth)))
	);

	function fail() {
		viewer?.destroy();
		viewer = undefined;
		phase = 'failed';
		trouble = words.failed;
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
			viewer = scene.createHow(host!, data, {
				reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
				small: matchMedia('(pointer: coarse), (max-width: 599px), (max-height: 599px)').matches,
				onReady: () => (phase = 'ready'),
				onDepth: (value) => (share = value),
				onFail: fail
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

	function seek(to: number) {
		at = Math.min(steps.length - 1, Math.max(0, Math.round(to)));
		viewer?.go(at);
	}
</script>

<div class={['hw', phase === 'ready' && 'hw-ready']}>
	<div class="hw-picture">
		<div class="mv-stage" data-state={phase} role="group" aria-label={how.stageLabel(name)}>
			{#if still && phase !== 'ready'}<img
					class="mv-still"
					{...imageAttrs(still.src, STILL_SIZES, true)}
					src={still.src}
					alt={still.alt}
				/>{/if}
			<div class="mv-host" bind:this={host}></div>
			{#if phase === 'ready' && full}
				<div class="hw-depth">
					<p>{how.depth}</p>
					<div class="hw-rule"><i style:top="{share * 100}%"></i></div>
					<p class="hw-where">{where}</p>
				</div>
			{/if}
		</div>
		{#if phase === 'ready'}
			<div class="hw-line">
				<Player
					skin="sea"
					time={at}
					length={steps.length - 1}
					stops={steps.map((_, index) => index)}
					stopNames={steps.map((step) => step.title)}
					title={steps[at].title}
					playing={null}
					live
					names={{
						time: how.steps,
						valueText: `${how.step(at + 1, steps.length)}: ${steps[at].title}`,
						previous: how.previous,
						next: how.next,
						play: '',
						pause: ''
					}}
					onstep={(by) => seek(at + by)}
					onseek={seek}
					ontoggle={() => {}}
				/>
			</div>
		{:else}
			<p class="hw-state" role="status">{phase === 'loading' ? how.loading : trouble}</p>
		{/if}
	</div>

	<div class="hw-words" aria-live="polite">
		{#each steps as step, index (step.title)}
			<section hidden={phase === 'ready' && index !== at}>
				<p class="stamp">{how.step(index + 1, steps.length)}</p>
				<h2>{step.title}</h2>
				{#if step.figure}
					<figure>
						<img
							src="data:image/svg+xml,{encodeURIComponent(
								`<svg xmlns='http://www.w3.org/2000/svg' viewBox='${step.figure.view_box}'>${step.figure.svg}</svg>`
							)}"
							alt={step.figure.aria}
						/>
						<figcaption class="hw-fine">{step.figure.caption}</figcaption>
					</figure>
				{/if}
				{#each step.text as text (text)}<p>{text}</p>{/each}
				{#if step.times}
					<table>
						<tbody>
							{#each step.times as row (row.time)}
								<tr><th scope="row">{row.time}</th><td>{row.what}</td></tr>
							{/each}
						</tbody>
					</table>
				{/if}
				{#if step.sourceLine}<p class="hw-fine">{step.sourceLine}</p>{/if}
				{#if step.note}<p class="hw-fine">{step.note}</p>{/if}
				<details>
					<summary>{how.sources}</summary>
					<p class="hw-fine">
						{#each step.sources as source, place (source.id)}
							{place ? '; ' : ''}<a
								href={`${modelSourcesAddress(modelId)}#${sourceAnchor(source.id)}`}>{source.text}</a
							>
						{/each}
					</p>
				</details>
			</section>
		{/each}
	</div>
</div>

<style>
	.hw {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 20px;
		margin-block-start: 10px;
	}
	.mv-stage {
		position: relative;
		block-size: clamp(22rem, 100vh - 24rem, 40rem);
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
	.hw-depth {
		position: absolute;
		inset-inline-end: 14px;
		inset-block: 14px;
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		gap: 8px;
		pointer-events: none;
		font-size: 0.75rem;
		color: #9ca3a8;
		text-shadow: 0 1px 6px #000;
	}
	.hw-rule {
		position: relative;
		flex: 1;
		inline-size: 1px;
		background: #9ca3a8;
		margin-inline-end: 4px;
	}
	.hw-rule i {
		position: absolute;
		inset-inline-start: -4px;
		inline-size: 9px;
		block-size: 9px;
		margin-block-start: -4px;
		border-radius: 50%;
		background: var(--accent);
	}
	.hw-where {
		color: #e8e6df;
		max-inline-size: 12rem;
		text-align: end;
	}
	p {
		margin: 0 0 8px;
	}
	.hw-line {
		/* Room over the line for the step's name. */
		padding-block-start: 18px;
		padding-inline: 2px;
	}
	.hw-state {
		color: var(--muted);
	}
	h2 {
		margin-block: 0 10px;
		font-size: 1.4rem;
	}
	section {
		max-inline-size: 60ch;
		margin-block-end: 24px;
	}
	figure {
		margin: 0 0 12px;
	}
	img {
		inline-size: 100%;
		block-size: auto;
		border-radius: 6px;
	}
	table {
		border-collapse: collapse;
		margin-block-end: 10px;
		font-size: 0.9rem;
	}
	th,
	td {
		text-align: start;
		vertical-align: top;
		padding: 4px 10px 4px 0;
		border-block-end: 1px solid var(--rule);
		font-weight: 400;
	}
	th {
		white-space: nowrap;
		color: var(--muted);
	}
	.hw-fine {
		color: var(--muted);
		font-size: 0.8rem;
	}
	summary {
		min-block-size: 44px;
		align-content: center;
		cursor: pointer;
		color: var(--muted);
		font-size: 0.85rem;
	}
	@media (min-width: 900px) {
		.hw-ready {
			grid-template-columns: 22rem minmax(0, 1fr);
			align-items: start;
		}
		.hw-ready .hw-picture {
			order: 2;
		}
		.hw-ready .hw-words {
			max-block-size: clamp(26rem, 100vh - 20rem, 44rem);
			overflow-y: auto;
		}
	}
	@media (max-width: 899px) {
		.mv-stage {
			block-size: 46vh;
		}
	}
</style>
