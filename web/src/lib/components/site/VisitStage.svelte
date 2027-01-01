<!-- The stage of a visit: the village fills it, one caption and the way from stop to stop lie over its
foot. Until it runs, and where it cannot, the still stands there and the page's words tell the visit. -->
<script lang="ts">
	import { clearOf } from '#lib/site/clear-labels.ts';
	import { modelDataAddress } from '#lib/address.ts';
	import { onMount } from 'svelte';
	import type { Label, Visit } from '#lib/model/scene/village/visit.ts';
	import FilmPlayer from '#lib/components/site/FilmPlayer.svelte';
	import { firstSentence } from '#lib/model/sentence.ts';
	import type { FilmView } from '#lib/site/film.ts';
	import type { SceneData } from '#lib/model/types.ts';
	import type { SiteData } from '#lib/site/types.ts';
	import { site as words } from '#lib/strings/site.ts';

	interface Props {
		name: string;
		dataHref: string;
		craftHref: string | null;
		still?: { src: string; alt: string };
		stops: { id: string; title: string; text: string; ours?: string }[];
		id: string;
		films: FilmView[];
	}

	let { name, dataHref, craftHref, still, stops, id, films }: Props = $props();

	let phase = $state<'still' | 'loading' | 'ready' | 'failed'>('still');
	let trouble = $state('');
	let waiting = $state(false);
	let at = $state(0);
	let more = $state(false);
	let moving = $state(true);
	let less = $state(false);
	let host = $state<HTMLElement>();
	let visit = $state.raw<Visit>();
	let labels = $state.raw<Label[]>([]);
	let stage = $state<HTMLElement>();
	let watching = $state(false);

	function leaveFilm(stopId?: string) {
		const found = stops.findIndex((one) => one.id === stopId);
		if (found >= 0) {
			at = found;
			visit?.go(stops[found].id);
		}
		visit?.direct(null);
		more = false;
	}
	const stop = $derived(stops[at]);
	const line = $derived(firstSentence(stop.text));

	// The names give way to what lies over the view. They are settled when drawn and again a frame
	// later, when whatever came with them has its place.
	function settle() {
		if (!stage) return;
		const names = [...stage.querySelectorAll<HTMLElement>('.mv-label')];
		for (const name of names) {
			name.style.marginBlockStart = '';
			name.style.visibility = '';
		}
		// A rectangle's sides are read one by one: a copy of the browser's own would carry none of them.
		const box = (one: Element) => {
			const { left, top, right, bottom } = one.getBoundingClientRect();
			return { left, top, right, bottom };
		};
		const taken = [...stage.querySelectorAll('button, .mv-caption, .mv-choose p')].map(box);
		clearOf(names.map(box), taken, box(stage)).forEach((by, i) => {
			if (by === null) names[i].style.visibility = 'hidden';
			else names[i].style.marginBlockStart = `${by}px`;
		});
	}
	$effect(() => {
		void labels;
		void phase;
		settle();
		requestAnimationFrame(() => requestAnimationFrame(settle));
	});

	let gone = false;

	function fail() {
		visit?.destroy();
		visit = undefined;
		phase = 'failed';
		trouble = words.failed;
	}

	async function start() {
		waiting = false;
		phase = 'loading';
		try {
			const read = async <T,>(href: string) => {
				const response = await fetch(href);
				if (!response.ok) throw new Error(`${href}: ${response.status}`);
				return response.json() as Promise<T>;
			};
			// Each building is drawn from its own model, the same as on its page. They are asked for as soon
			// as the site's record names them, while the code is still on its way.
			const site = read<SiteData>(dataHref).then(async (found) => {
				await Promise.all(
					found.buildings.map(async (one) => {
						one.data = await read<SceneData>(modelDataAddress(one.model));
					})
				);
				return found;
			});
			const [data, craft, scene] = await Promise.all([
				site,
				craftHref ? read<SceneData>(craftHref) : null,
				import('#lib/model/scene/index.ts'),
				// Asked for alongside the viewer, so that the village does not wait for it.
				import('#lib/model/scene/village/visit.ts')
			]);
			await new Promise(requestAnimationFrame);
			if (gone) return;
			const made = await scene.createVisit(host!, data, craft, {
				reducedMotion: less,
				small: matchMedia('(pointer: coarse), (max-width: 599px), (max-height: 599px)').matches,
				onReady: () => (phase = 'ready'),
				onFail: fail,
				onLabels: (next) => (labels = next)
			});
			// Left while its code was on the way.
			if (gone) return made.destroy();
			visit = made;
		} catch (error) {
			if (gone) return;
			console.warn(error);
			fail();
		}
	}

	onMount(() => {
		// A building's page leads to the stop it is seen from.
		const wanted = stops.findIndex((one) => `#${one.id}` === location.hash);
		if (wanted > 0) at = wanted;
		less = matchMedia('(prefers-reduced-motion: reduce)').matches;
		moving = !less;
		const probe = document.createElement('canvas').getContext('webgl2');
		if (!probe) trouble = words.noWebgl;
		else {
			probe.getExtension('WEBGL_lose_context')?.loseContext();
			if (less) waiting = true;
			else start();
		}
		return () => {
			gone = true;
			visit?.destroy();
		};
	});

	$effect(() => {
		visit?.go(stop.id);
	});
	$effect(() => {
		visit?.move(moving);
	});

	function step(by: number) {
		at = (at + by + stops.length) % stops.length;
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
</script>

<div
	class="mv-stage mv-visit"
	bind:this={stage}
	data-state={phase}
	role="group"
	aria-label={words.sceneLabel(name)}
>
	{#if still && phase !== 'ready'}<img class="mv-still" src={still.src} alt={still.alt} />{/if}
	<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
	<div
		class="mv-host"
		bind:this={host}
		role="application"
		tabindex={phase === 'ready' ? 0 : -1}
		aria-label={words.look}
		onkeydown={keys}
	></div>

	{#if phase === 'ready'}
		{#each labels as label (label.text)}
			<span class="mv-label" style:left="{label.x * 100}%" style:top="{label.y * 100}%"
				>{label.text}</span
			>
		{/each}
		<div class="mv-tools">
			<button type="button" aria-label={words.left} onclick={() => visit?.nudge(0.35, 0, 1)}>
				↺
			</button>
			<button type="button" aria-label={words.right} onclick={() => visit?.nudge(-0.35, 0, 1)}>
				↻
			</button>
			<button type="button" aria-label={words.nearer} onclick={() => visit?.nudge(0, 0, 0.75)}>
				+
			</button>
			<button type="button" aria-label={words.further} onclick={() => visit?.nudge(0, 0, 1.33)}>
				−
			</button>
			<button type="button" aria-label={words.up} onclick={() => visit?.nudge(0, -0.18, 1)}>
				⤒
			</button>
			<button type="button" aria-label={words.down} onclick={() => visit?.nudge(0, 0.18, 1)}>
				⤓
			</button>
			{#if !less && !watching}
				<button
					type="button"
					aria-label={moving ? words.pause : words.play}
					onclick={() => (moving = !moving)}
				>
					{moving ? '❚❚' : '▶'}
				</button>
			{/if}
		</div>
		{#if films.length}
			<FilmPlayer site={id} {films} visit={visit!} bind:watching onleave={leaveFilm} />
		{/if}
		<div class="mv-foot" hidden={watching}>
			<div class="mv-caption" aria-live="polite">
				<p class="mv-note">{words.ours}</p>
				<h2>{stop.title}</h2>
				<p>{more ? stop.text : line}</p>
				{#if !more && stop.ours && !line.includes(stop.ours)}<p class="mv-ours">{stop.ours}</p>{/if}
				{#if line !== stop.text}
					<button type="button" aria-expanded={more} onclick={() => (more = !more)}>
						{more ? words.less : words.more}
					</button>
				{/if}
			</div>
			<div class="mv-way">
				<button type="button" aria-label={words.previous} onclick={() => step(-1)}>←</button>
				<span>{words.count(at + 1, stops.length)}</span>
				<button type="button" aria-label={words.next} onclick={() => step(1)}>→</button>
			</div>
		</div>
	{:else}
		<p class="mv-state" role="status">
			{#if waiting}
				{words.stillByChoice}
				<button type="button" onclick={start}>{words.open}</button>
			{:else}
				{phase === 'loading' ? words.loading : trouble}
			{/if}
		</p>
	{/if}
</div>

<style>
	.mv-visit {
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
	.mv-label {
		position: absolute;
		translate: -50% -50%;
		padding: 2px 7px;
		border-radius: 4px;
		background: rgb(2 6 12 / 0.75);
		font-size: 0.72rem;
		white-space: nowrap;
		pointer-events: none;
	}
	.mv-tools {
		position: absolute;
		inset-block-start: 12px;
		inset-inline-end: 12px;
		inset-inline-start: 12px;
		justify-content: flex-end;
		flex-wrap: wrap;
		display: flex;
		gap: 6px;
	}
	button {
		min-block-size: 44px;
		min-inline-size: 44px;
		border: 1px solid rgb(230 244 247 / 0.26);
		border-radius: var(--radius-ctl);
		background: rgb(2 6 12 / 0.82);
		color: var(--ink);
		font: 1rem var(--text-font);
		cursor: pointer;
	}
	button:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}
	.mv-foot {
		position: absolute;
		inset-inline: 0;
		inset-block-end: 0;
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 16px;
		padding: 56px 28px 18px;
		/* Full under the words at every stop: only the room above them fades. */
		background: linear-gradient(transparent, rgb(2 6 12 / 0.84) 56px);
		pointer-events: none;
	}
	.mv-caption,
	.mv-caption p.mv-note {
		display: block;
		margin-block-end: 4px;
		font: 0.72rem var(--text-font);
		color: var(--muted);
	}
	.mv-caption p.mv-ours {
		display: block;
		margin-block-start: 4px;
		color: var(--muted);
		font-size: 0.9rem;
	}
	.mv-way {
		pointer-events: auto;
		text-shadow: 0 1px 8px #000;
	}
	.mv-caption {
		max-inline-size: 60ch;
		max-block-size: 45vh;
		overflow-y: auto;
	}
	.mv-caption h2 {
		margin: 0 0 4px;
		font-size: 1.25rem;
	}
	.mv-caption p {
		display: inline;
		margin: 0;
		font-family: 'Source Serif 4', serif;
		font-size: 1.05rem;
		line-height: 1.45;
	}
	.mv-caption button {
		min-inline-size: 0;
		margin-block: -10px;
		padding-inline: 8px;
		border: 0;
		background: transparent;
		color: var(--accent);
		font: 600 0.8rem var(--text-font);
		text-decoration: underline;
		text-underline-offset: 3px;
	}
	.mv-way {
		display: flex;
		align-items: center;
		gap: 10px;
		font-size: 0.8rem;
		white-space: nowrap;
	}
	.mv-state {
		position: absolute;
		inset-block-end: 12px;
		inset-inline: 16px;
		margin: 0;
		padding: 8px 12px;
		border-radius: 8px;
		background: rgb(2 6 12 / 0.78);
		color: var(--ink);
		width: fit-content;
	}
	.mv-state button {
		margin-inline-start: 8px;
		padding-inline: 14px;
	}
	.mv-foot[hidden] {
		display: none;
	}
	@media (min-width: 700px) {
		.mv-visit {
			block-size: clamp(32rem, 100vh - 15rem, 56rem);
		}
	}
	@media (max-width: 699px) {
		.mv-foot {
			flex-direction: column;
			align-items: stretch;
			gap: 8px;
			padding: 40px 12px 10px;
			background: linear-gradient(transparent, rgb(2 6 12 / 0.84) 40px);
		}
		.mv-way {
			justify-content: space-between;
		}
		.mv-caption {
			max-block-size: 34vh;
		}
		.mv-caption p {
			font-size: 0.95rem;
		}
	}
</style>
