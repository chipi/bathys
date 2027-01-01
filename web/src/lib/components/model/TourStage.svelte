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
		where: Record<string, { along: number; fromBow: number; deck: 'upper' | 'main' | 'below' }>;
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
	// Whether the opened text is taller than its box, and whether its end has been reached.
	let cut = $state(false);
	let atEnd = $state(false);

	function scrolls(box: HTMLElement) {
		const look = () => {
			cut = box.scrollHeight - box.clientHeight > 1;
			atEnd = box.scrollHeight - box.clientHeight - box.scrollTop <= 1;
		};
		const sized = new ResizeObserver(look);
		sized.observe(box);
		box.addEventListener('scroll', look);
		look();
		return () => {
			sized.disconnect();
			box.removeEventListener('scroll', look);
		};
	}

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
				import('#lib/model/scene/index.ts'),
				// Asked for beside the viewer, so that it does not wait for the viewer to ask.
				import('#lib/model/scene/tour/tour.ts')
			]);
			await new Promise(requestAnimationFrame);
			if (gone) return;
			const made = await scene.createTour(host!, data, ship, craft, {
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
						<!-- She is seen from her right side: her bow is at the right. -->
						<b>{words.tour.bow} →</b>
					</div>
				{/if}
				<span>{words.tour.deck[here.deck]}</span>
				<span>
					{words.tour.fromBow(
						number.format(here.fromBow),
						number.format(Math.round(here.fromBow / 0.3048))
					)}
				</span>
			</div>
		{/if}
		<div class="mv-foot">
			<!-- Closed, the foot shows what the stop rests on and its first sentence; opened, the whole of
			     it stands in a panel of its own, so that no line lies over another. -->
			{#if !more && stop.ours}<p class="mv-side">{stop.ours}</p>{/if}
			<div class="mv-caption" aria-live="polite">
				{#if !more}<p>{line}</p>{/if}
				{#if more}
					<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
					<div
						class="mv-full"
						id="tour-full"
						tabindex="0"
						role="region"
						aria-label={stop.title}
						{@attach scrolls}
					>
						<p>{stop.text}</p>
						{#if stop.ours}<p class="mv-rests">{stop.ours}</p>{/if}
					</div>
					{#if cut}
						<p class="mv-below" data-below style:visibility={atEnd ? 'hidden' : 'visible'}>
							{words.tour.below} ▾
						</p>
					{/if}
				{/if}
				{#if line !== stop.text || stop.ours}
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
	.mv-outline b {
		display: block;
		text-align: end;
		font-size: 0.65rem;
		font-weight: 400;
		line-height: 1;
		color: var(--muted);
	}
	.mv-outline i {
		position: absolute;
		inset-block: -3px 0.6rem;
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
	/* On a wide screen the words stand at the left: the dark lies behind them and under the player,
	   and leaves the right of the picture clear. */
	@media (min-width: 761px) {
		.mv-foot {
			background:
				linear-gradient(transparent, rgb(2 6 12 / 0.84)) bottom / 100% 120px no-repeat,
				radial-gradient(120% 130% at 0 100%, rgb(2 6 12 / 0.9) 38%, transparent 64%);
		}
	}
	.mv-foot :global(.dl-player) {
		pointer-events: auto;
	}
	.mv-side {
		margin: 0 0 8px;
		max-inline-size: 70ch;
		inline-size: fit-content;
		padding: 4px 8px;
		border-radius: 6px;
		background: rgb(2 6 12 / 0.82);
		font-size: 0.75rem;
		color: var(--muted);
		text-shadow: 0 1px 6px #000;
	}
	.mv-caption {
		margin: 0 0 34px;
		max-inline-size: 58ch;
		pointer-events: auto;
		font-family: 'Source Serif 4', serif;
		font-size: 1.1rem;
		line-height: 1.45;
		text-shadow: 0 1px 8px #000;
	}
	.mv-caption > p {
		display: inline;
		margin: 0;
	}
	.mv-full {
		/* It grows to its text while the box of the ship above stays clear; on a short screen it
		   scrolls, and says so under it. */
		max-block-size: min(20rem, max(8rem, 100vh - 31rem));
		overflow-y: auto;
		scrollbar-width: thin;
		scrollbar-color: var(--muted) transparent;
		margin-block-end: 14px;
		padding: 12px 14px;
		border-radius: var(--radius-ctl);
		background: rgb(2 6 12 / 0.92);
		font-size: 0.98rem;
		text-shadow: none;
	}
	.mv-full p {
		margin: 0;
	}
	.mv-caption > .mv-below {
		display: block;
		margin: -10px 0 10px;
		font: 0.75rem var(--text-font);
		color: var(--accent);
	}
	.mv-full .mv-rests {
		margin-block-start: 8px;
		font: 0.75rem var(--text-font);
		color: var(--muted);
	}
	.mv-full:focus-visible,
	.mv-caption button:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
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
		.mv-full {
			font-size: 0.9rem;
		}
		.mv-side {
			margin-inline: 6px;
			font-size: 0.68rem;
		}
	}
</style>
