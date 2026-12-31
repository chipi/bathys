<!-- A film over the visit's stage: started by a press, held by a drag, with its sentence, its ten ticks and
the line that says whose it is. The film's run is fetched when it is first started. -->
<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import { filmDataAddress } from '#lib/address.ts';
	import type { Director, FilmState } from '#lib/model/scene/village/film/director.ts';
	import type { Visit } from '#lib/model/scene/village/visit.ts';
	import type { FilmData, FilmView } from '#lib/site/film.ts';
	import { film as words } from '#lib/strings/film.ts';

	interface Props {
		site: string;
		films: FilmView[];
		visit: Visit;
		watching: boolean;
		// Back to the walk, at the shot's nearest stop where it has one.
		onleave: (stop?: string) => void;
	}

	let { site, films, visit, watching = $bindable(), onleave }: Props = $props();

	let film = $state.raw<FilmView>();
	let director = $state.raw<Director | null>(null);
	let now = $state.raw<FilmState>({ t: 0, shot: 0, playing: false, held: false, ended: false });
	let loading = $state(false);
	let failed = $state(false);
	// The keys stay with the reader: into the film at its play button, back to the button that started it.
	let playButton = $state<HTMLButtonElement>();
	const chooser = $state<Record<string, HTMLButtonElement | undefined>>({});
	// On a phone the ten ticks stand on a row above the buttons, and come before them for the keys too.
	const narrow = new MediaQuery('max-width: 699px');
	const shot = $derived(film?.shots[now.shot]);
	const total = $derived(film?.shots.reduce((sum, one) => sum + one.seconds, 0) ?? 0);
	const startOf = (i: number) => film!.shots.slice(0, i).reduce((sum, one) => sum + one.seconds, 0);
	const seconds = (one: FilmView) => one.shots.reduce((sum, s) => sum + s.seconds, 0);

	let gone = false;
	let run: FilmData | undefined;
	// Off until a reader turns it on; made by us as it plays.
	let sounding = $state(false);
	let speaker: { close(): void } | undefined;
	function hush() {
		director?.sound(null);
		speaker?.close();
		speaker = undefined;
		sounding = false;
	}
	async function sound() {
		if (sounding) return hush();
		// A browser lets sound start only within the press itself.
		const context = new AudioContext();
		sounding = true;
		const code = await import('#lib/model/scene/village/film/sound.ts');
		if (gone || !director) return void context.close();
		const made = code.createSound(context, run?.cues);
		speaker = made;
		director.sound(made);
		visit.redraw();
	}
	onMount(() => () => {
		gone = true;
		hush();
	});

	async function watch(chosen: FilmView) {
		loading = true;
		failed = false;
		try {
			const [response, code] = await Promise.all([
				fetch(filmDataAddress(site, chosen.id)),
				import('#lib/model/scene/village/film/director.ts')
			]);
			if (!response.ok) throw new Error(`film: ${response.status}`);
			const data = (await response.json()) as FilmData;
			if (gone) return;
			film = chosen;
			run = data;
			watching = true;
			director = visit.direct((stage) => code.createDirector(stage, data, (next) => (now = next)));
			await tick();
			playButton?.focus();
		} catch (error) {
			console.warn(error);
			failed = true;
		}
		loading = false;
	}

	async function leave() {
		const stop = shot?.stop;
		const left = film?.id;
		hush();
		director = null;
		watching = false;
		onleave(stop);
		await tick();
		if (left) chooser[left]?.focus();
	}

	// Every change goes to the director, and the stage draws again.
	function tell(act: (director: Director) => void) {
		if (!director) return;
		act(director);
		visit.redraw();
	}

	const toggle = () => tell((d) => (now.playing ? d.pause() : d.play()));
	const to = (i: number) =>
		tell((d) => d.seek(startOf(Math.max(0, Math.min(film!.shots.length - 1, i))) + 0.001));
	// One button for play, pause, go on and again, so that the focus stays on it as its word changes.
	const main = () => (now.ended || now.held ? tell((d) => d.play()) : toggle());
</script>

{#if !watching}
	<div class="mv-choose" role="group" aria-label={words.choose}>
		{#each films as one (one.id)}
			<button
				type="button"
				class="btn"
				aria-disabled={loading}
				bind:this={chooser[one.id]}
				onclick={() => !loading && watch(one)}
			>
				▶ {one.button} <span>{words.seconds(seconds(one))}</span>
			</button>
		{/each}
		<button type="button" class="btn" aria-pressed="true">{words.walk}</button>
		{#if loading || failed}<p role="status">{loading ? words.loading : words.failed}</p>{/if}
	</div>
{:else if film && shot}
	{#if now.depth !== undefined}<p class="mv-depth">{words.depth(now.depth)}</p>{/if}
	<div class="mv-film">
		<p class="mv-mark">
			{film.mark}
			{#if sounding}<span>{words.soundNote}</span>{/if}
		</p>
		<p class="mv-sentence" aria-live="polite">
			{now.ended && film.card ? film.card.text : shot.text}
		</p>
		<div class="mv-bar">
			{#if narrow.current}{@render ticks(film)}{/if}
			<button
				type="button"
				aria-label={words.previous}
				aria-disabled={now.shot === 0}
				onclick={() => now.shot > 0 && to(now.shot - 1)}>←</button
			>
			<button
				type="button"
				class={{ btn: now.ended || now.held }}
				aria-label={now.ended || now.held ? undefined : now.playing ? words.pause : words.play}
				bind:this={playButton}
				onclick={main}
			>
				{now.ended ? words.again : now.held ? words.goOn : now.playing ? '❚❚' : '▶'}
			</button>
			<button
				type="button"
				aria-label={words.next}
				aria-disabled={now.shot === film.shots.length - 1}
				onclick={() => now.shot < film!.shots.length - 1 && to(now.shot + 1)}>→</button
			>
			{#if !narrow.current}{@render ticks(film)}{/if}
			<span class="mv-time">{words.time(now.t, total)}</span>
			<button type="button" class="btn mv-sound" aria-pressed={sounding} onclick={sound}>
				{sounding ? words.soundOff : words.soundOn}
			</button>
			<button type="button" class="btn" onclick={leave}>
				{now.ended ? words.walk : words.leave}
			</button>
		</div>
	</div>
{/if}

{#snippet ticks(of: FilmView)}
	<div class="mv-ticks" role="group" aria-label={words.ticks}>
		{#each of.shots as one, i (one.id)}
			<button
				type="button"
				aria-label={words.shot(i + 1, of.shots.length)}
				aria-current={i === now.shot ? 'step' : undefined}
				style:flex-grow={one.seconds}
				style:--done={Math.max(0, Math.min(1, (now.t - startOf(i)) / one.seconds))}
				onclick={() => to(i)}><i></i></button
			>
		{/each}
	</div>
{/snippet}

<style>
	/* The arrows and play are round; what carries words takes the site's own button. */
	button:not(.btn) {
		min-block-size: 44px;
		min-inline-size: 44px;
		border: 1px solid rgb(230 244 247 / 0.26);
		border-radius: 50%;
		background: rgb(2 6 12 / 0.82);
		color: var(--ink);
		font: 1rem var(--text-font);
		cursor: pointer;
	}
	.btn {
		justify-content: center;
		min-height: 44px;
		padding: 6px 16px;
		border-radius: var(--radius-ctl, 4px);
		background: rgb(2 6 12 / 0.82);
		font-size: 0.85rem;
	}
	button[aria-disabled='true'] {
		opacity: 0.45;
		cursor: default;
	}
	button:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}
	.mv-choose {
		position: absolute;
		inset-block-start: 68px;
		inset-inline: 12px;
		display: flex;
		flex-wrap: wrap;
		justify-content: flex-end;
		gap: 8px;
		pointer-events: none;
	}
	.mv-choose button {
		pointer-events: auto;
	}
	.mv-choose button[aria-pressed='true'] {
		border-color: var(--accent);
	}
	.mv-choose span {
		color: var(--muted);
		font-size: 0.8rem;
	}
	.mv-choose p {
		inline-size: 100%;
		margin: 0;
		text-align: end;
		text-shadow: 0 1px 8px #000;
	}
	.mv-depth {
		position: absolute;
		inset-block-start: 68px;
		inset-inline-start: 16px;
		margin: 0;
		padding: 2px 8px;
		border-radius: var(--radius-ctl, 4px);
		background: rgb(2 6 12 / 0.7);
		font: 0.85rem var(--text-font);
		font-variant-numeric: tabular-nums;
		pointer-events: none;
	}
	.mv-film {
		position: absolute;
		inset-inline: 0;
		inset-block-end: 0;
		padding: 64px 24px 14px;
		/* Dark enough under the words that they stand over lit sand as over deep water. */
		background: linear-gradient(transparent, rgb(2 6 12 / 0.82) 56px, rgb(2 6 12 / 0.94));
		pointer-events: none;
	}
	.mv-mark {
		margin: 0 0 6px;
		font: 0.78rem var(--text-font);
		color: #c5d6e0;
		text-shadow: 0 1px 3px #000;
	}
	.mv-sentence {
		margin: 0 0 10px;
		max-inline-size: 62ch;
		min-block-size: 3em;
		font-family: 'Source Serif 4', serif;
		font-size: 1.2rem;
		line-height: 1.45;
		color: #fff;
		text-shadow: 0 1px 4px #000;
	}
	.mv-bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
		pointer-events: auto;
	}
	.mv-ticks {
		display: flex;
		flex: 1 1 12rem;
		gap: 3px;
	}
	.mv-ticks button:not(.btn) {
		flex-basis: 0;
		min-inline-size: 0;
		padding: 0;
		border: 0;
		border-radius: 0;
		background: transparent;
	}
	.mv-ticks i {
		display: block;
		block-size: 4px;
		background: linear-gradient(
			to right,
			var(--accent) calc(var(--done) * 100%),
			rgb(230 244 247 / 0.28) 0
		);
	}
	.mv-ticks button[aria-current='step'] i {
		block-size: 8px;
	}
	.mv-time {
		font: 0.8rem var(--text-font);
		font-variant-numeric: tabular-nums;
	}
	@media (max-width: 699px) {
		/* Below the stage's own buttons, which take two rows here. */
		.mv-choose {
			inset-block-start: 120px;
		}
		.mv-film {
			padding: 56px 12px 10px;
		}
		.mv-sentence {
			font-size: 1rem;
		}
		.mv-ticks {
			flex-basis: 100%;
		}
		.mv-sound {
			margin-inline-start: auto;
		}
	}
</style>
