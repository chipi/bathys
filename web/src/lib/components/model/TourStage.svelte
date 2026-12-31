<!-- The stage of a ship's tour, the twin of the dive's: the ship fills it, where on her the stop is stands
at its edge, one caption and the line of stops lie over its foot. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import Player from '#lib/components/player/Player.svelte';
	import type { Visit } from '#lib/model/scene/village/visit.ts';
	import { firstSentence } from '#lib/model/sentence.ts';
	import type { SceneData } from '#lib/model/types.ts';
	import type { SiteData } from '#lib/site/types.ts';
	import { imageAttrs, rung, STILL_SIZES } from '#lib/pictures.ts';
	import { model as words } from '#lib/strings/model.ts';

	interface Props {
		name: string;
		dataHref: string;
		shipHref: string;
		craftHref: string | null;
		still?: { src: string; alt: string };
		// The ship seen from her side, for the mark of where the stop is.
		outline?: string;
		stops: { id: string; title: string; text: string; ours?: string }[];
		where: Record<string, { along: number; fromBow: number }>;
	}

	let { name, dataHref, shipHref, craftHref, still, outline, stops, where }: Props = $props();

	const number = new Intl.NumberFormat('en-GB');
	let at = $state(0);
	let more = $state(false);
	let phase = $state<'still' | 'loading' | 'ready' | 'failed'>('still');
	let trouble = $state('');
	let host = $state<HTMLElement>();
	let visit = $state.raw<Visit>();
	const stop = $derived(stops[at]);
	const line = $derived(firstSentence(stop.text));
	const here = $derived(where[stop.id]);

	function go(to: number) {
		at = Math.min(stops.length - 1, Math.max(0, to));
		more = false;
	}

	function keys(event: KeyboardEvent) {
		const by = (
			{
				ArrowLeft: [0.14, 0, 1],
				ArrowRight: [-0.14, 0, 1],
				ArrowUp: [0, -0.1, 1],
				ArrowDown: [0, 0.1, 1],
				'+': [0, 0, 0.85],
				'=': [0, 0, 0.85],
				'-': [0, 0, 1.18]
			} as Record<string, [number, number, number]>
		)[event.key];
		if (!by) return;
		event.preventDefault();
		visit?.nudge(...by);
	}

	function fail() {
		visit?.destroy();
		visit = undefined;
		phase = 'failed';
		trouble = words.tour.failed;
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
		const read = async <T,>(href: string) => {
			const response = await fetch(href);
			if (!response.ok) throw new Error(`${href}: ${response.status}`);
			return response.json() as Promise<T>;
		};
		const start = async () => {
			const [data, ship, craft, scene] = await Promise.all([
				read<SiteData>(dataHref),
				read<SceneData>(shipHref),
				craftHref ? read<SceneData>(craftHref) : null,
				import('#lib/model/scene/index.ts')
			]);
			data.buildings[0].data = ship;
			await new Promise(requestAnimationFrame);
			if (gone) return;
			const made = await scene.createTour(host!, data, craft, {
				reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
				small: matchMedia('(pointer: coarse), (max-width: 599px), (max-height: 599px)').matches,
				onReady: () => (phase = 'ready'),
				onFail: fail
			});
			if (gone) return made.destroy();
			visit = made;
		};
		start().catch((error: unknown) => {
			if (gone) return;
			console.warn(error);
			fail();
		});
		return () => {
			gone = true;
			visit?.destroy();
		};
	});

	$effect(() => {
		visit?.go(stop.id);
	});
</script>

<div
	class="mv-stage mv-ship"
	data-state={phase}
	role="group"
	aria-label={words.tour.sceneLabel(name)}
>
	{#if still && phase !== 'ready'}
		<img
			class="mv-still"
			{...imageAttrs(still.src, STILL_SIZES, true)}
			src={still.src}
			alt={still.alt}
		/>
	{/if}
	<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
	<div
		class="mv-host"
		bind:this={host}
		role="application"
		tabindex={phase === 'ready' ? 0 : -1}
		aria-label={words.tour.sceneLabel(name)}
		onkeydown={keys}
	></div>

	{#if phase === 'ready'}
		{#if here}
			<div class="mv-where">
				<span class="stamp">{words.tour.where}</span>
				{#if outline}
					<div class="mv-outline">
						<img src={rung(outline, 480)} alt="" />
						<i style:left="{here.along * 100}%"></i>
					</div>
				{/if}
				<span>
					{words.tour.fromBow(
						number.format(here.fromBow),
						number.format(Math.round(here.fromBow / 0.3048))
					)}
				</span>
			</div>
		{/if}
		<div class="mv-foot">
			{#if stop.ours}<p class="mv-side">{stop.ours}</p>{/if}
			<div class="mv-caption" aria-live="polite">
				<p>{more ? stop.text : line}</p>
				{#if line !== stop.text}
					<button type="button" aria-expanded={more} onclick={() => (more = !more)}>
						{more ? words.dive.less : words.dive.more}
					</button>
				{/if}
			</div>
			<Player
				skin="sea"
				time={at}
				length={stops.length - 1}
				stops={stops.map((_, k) => k)}
				stopNames={stops.map((one) => one.title)}
				title={stop.title}
				playing={null}
				live
				names={{
					time: words.tour.line,
					valueText: stop.title,
					previous: words.tour.previous,
					next: words.tour.next,
					play: '',
					pause: ''
				}}
				onstep={(by) => go(at + by)}
				onseek={(to) => go(Math.round(to))}
				ontoggle={() => {}}
			/>
		</div>
	{:else}
		<p class="mv-state" role="status">{phase === 'loading' ? words.tour.loading : trouble}</p>
	{/if}
</div>

<style>
	.mv-ship {
		position: relative;
		block-size: clamp(34rem, 100vh - 9rem, 56rem);
		margin-block: 16px 32px;
		border-radius: var(--radius-img);
		overflow: hidden;
		background: #04101c;
	}
	.mv-still,
	.mv-host {
		position: absolute;
		inset: 0;
		inline-size: 100%;
		block-size: 100%;
	}
	.mv-still {
		object-fit: cover;
	}
	.mv-host:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: -3px;
	}
	.mv-host :global(canvas) {
		display: block;
		inline-size: 100%;
		block-size: 100%;
		cursor: grab;
	}
	.mv-where {
		position: absolute;
		inset-block-start: 12px;
		inset-inline-end: 12px;
		display: grid;
		justify-items: end;
		gap: 4px;
		padding: 8px 12px;
		border-radius: 8px;
		background: rgb(2 6 12 / 0.78);
		font-size: 0.75rem;
		pointer-events: none;
	}
	.mv-outline {
		position: relative;
		inline-size: 14rem;
	}
	.mv-outline img {
		display: block;
		inline-size: 100%;
		filter: brightness(0) invert(0.82);
	}
	.mv-outline i {
		position: absolute;
		inset-block: -3px;
		inline-size: 3px;
		translate: -50% 0;
		border-radius: 2px;
		background: var(--accent);
	}
	.mv-foot {
		position: absolute;
		inset-inline: 0;
		inset-block-end: 0;
		padding: 56px 28px 18px;
		background: linear-gradient(transparent, rgb(2 6 12 / 0.84) 56px);
		pointer-events: none;
	}
	.mv-foot :global(.dl-player) {
		pointer-events: auto;
	}
	.mv-side {
		margin: 0 0 8px;
		max-inline-size: 70ch;
		font-size: 0.75rem;
		color: var(--muted);
		text-shadow: 0 1px 6px #000;
	}
	.mv-caption {
		margin: 0 0 34px;
		max-inline-size: 58ch;
		max-block-size: 30vh;
		overflow-y: auto;
		pointer-events: auto;
		font-family: 'Source Serif 4', serif;
		font-size: 1.1rem;
		line-height: 1.45;
		text-shadow: 0 1px 8px #000;
	}
	.mv-caption p {
		display: inline;
		margin: 0;
	}
	.mv-caption button {
		min-block-size: 44px;
		margin-block: -12px;
		padding-inline: 8px;
		border: 0;
		background: transparent;
		color: var(--accent);
		font: 600 0.8rem var(--text-font);
		text-decoration: underline;
		text-underline-offset: 3px;
		cursor: pointer;
	}
	.mv-state {
		position: absolute;
		inset-block-end: 12px;
		inset-inline: 16px;
		margin: 0;
		color: var(--muted);
	}
	@media (min-width: 700px) {
		.mv-ship {
			block-size: clamp(32rem, 100vh - 18rem, 56rem);
		}
	}
	@media (max-width: 699px) {
		.mv-outline {
			inline-size: 9rem;
		}
		.mv-foot {
			padding: 40px 10px 10px;
		}
		.mv-caption {
			margin: 0 6px 30px;
			font-size: 0.95rem;
		}
		.mv-side {
			margin-inline: 6px;
			font-size: 0.68rem;
		}
	}
</style>
