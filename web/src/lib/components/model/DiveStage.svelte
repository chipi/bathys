<!-- The stage of a dive: the sea fills it, the depth stands at its edge, one caption and the player lie
lightly over its foot. It holds the day's time; the scene and the player only draw it. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import { player as playOf, type Player as Play } from '#lib/components/interactive/play.ts';
	import { clockOf, depthOf, stopAt } from '#lib/components/interactive/section.ts';
	import type { Stop } from '#lib/components/interactive/types.ts';
	import Player from '#lib/components/player/Player.svelte';
	import Gauge from '#lib/components/model/Gauge.svelte';
	import Latin from '#lib/components/model/Latin.svelte';
	import type { Diver, Label, View } from '#lib/model/scene/index.ts';
	import { floorOf, linksStops, sideAt, windowNoteAt } from '#lib/model/floors.ts';
	import { firstSentence } from '#lib/model/sentence.ts';
	import type { SceneData } from '#lib/model/types.ts';
	import { imageAttrs, STILL_SIZES } from '#lib/pictures.ts';
	import { feetAt } from '#lib/model/water.ts';
	import { interactive } from '#lib/strings/interactive.ts';
	import { rung } from '#lib/pictures.ts';
	import { model as words } from '#lib/strings/model.ts';

	interface Props {
		name: string;
		dataHref: string;
		still?: { src: string; alt: string };
		dive: {
			stops: Stop[];
			timeline: [number, number][];
			length: number;
			start: number;
			// The moment the scene opens on.
			rest: number;
			// The craft's side view, the gauge's marker.
			craft: string | null;
			// The scene's own day: depths exact, metres first and the feet in brackets.
			own: boolean;
			// What each stop shows on a bottom that is drawn, by the stop's id.
			seen: Record<string, string>;
		};
	}

	let { name, dataHref, still, dive }: Props = $props();

	const day = interactive.section;
	const number = new Intl.NumberFormat('en-GB');
	// Minutes of the dive a second of play covers, and how long it stays at each stop.
	const RATE = 7;
	const DWELL = 4;

	// Where the reader has put the time; until then, the moment the scene opens on.
	let picked = $state<number | null>(null);
	const minute = $derived(picked ?? dive.rest);
	const minutes = $derived(dive.stops.map((stop) => stop.minute));
	const at = $derived(stopAt(minutes, minute));
	const stop = $derived(dive.stops[at]);
	const full = $derived(Math.max(...dive.timeline.map(([, feet]) => feet)));
	const feet = $derived(feetAt(dive.timeline, minute));
	const seen = $derived(dive.seen[stop.id]);
	// Between two stops the scene goes from the one to the other with the time.
	const ahead = $derived(dive.stops[at + 1] ?? stop);
	const along = $derived(
		ahead.minute > stop.minute
			? Math.min(1, Math.max(0, (minute - stop.minute) / (ahead.minute - stop.minute)))
			: 0
	);
	// A day no source gives times shows no clock, and is stepped through, not played.
	const timed = $derived(dive.stops[0].clock !== '');
	const clock = $derived(
		!timed ? '' : Math.abs(minute - stop.minute) < 0.5 ? stop.clock : clockOf(dive.start, minute)
	);
	const depth = $derived(depthOf({ stops: dive.stops, exact: dive.own }, feet));
	const metres = $derived(number.format(depth.metres));
	const line = $derived(firstSentence(stop.text));
	// Under the depth: feet, and at a stop the pressure the stop records. None is worked out here.
	const under = $derived(
		[
			dive.own
				? `(${words.dive.feet(number.format(depth.feet))})`
				: words.dive.feet(number.format(depth.feet)),
			...(Math.abs(minute - stop.minute) < 0.5 && stop.bar
				? [words.dive.bar(number.format(stop.bar))]
				: [])
		].join(' · ')
	);
	let more = $state(false);

	let phase = $state<'still' | 'loading' | 'ready' | 'failed'>('still');
	let trouble = $state('');
	let playing = $state(false);
	let less = $state(false);
	let host = $state<HTMLElement>();
	let diver = $state.raw<Diver>();
	let play: Play | undefined;
	let dwell = 0;
	// A figure's drawing of the craft is large and stands here a few pixels wide: its narrow copy is
	// taken. A scene with its own stops names the model's side view, which is small already.
	const mark = $derived(dive.craft && !dive.own ? rung(dive.craft, 320) : dive.craft);
	// What the model says of its own views and of each stop; read with the geometry.
	let world = $state.raw<SceneData['scene']>();
	let chosen = $state<'out' | 'sphere'>();
	// A stop may open from the sphere, until the reader has chosen a side.
	const side = $derived(chosen ?? sideAt(world, stop.id));
	let inner = $state<'window' | 'cabin'>('window');
	let labels = $state.raw<Label[]>([]);
	const moment = $derived(world?.moments?.[stop.id]);
	// The floor that is drawn, whichever kind it is, and what of it is ours.
	const drawn = $derived(world?.bottom ?? world?.rift ?? world?.plain);
	const view = $derived<View | 'hatch'>(
		side === 'out' ? 'out' : moment?.view === 'hatch' && world?.hatch ? 'hatch' : inner
	);
	const windowNote = $derived(windowNoteAt(world, stop.id));
	const sideNote = $derived(
		view === 'window'
			? windowNote
			: view === 'cabin'
				? world?.cabin?.note
				: view === 'hatch'
					? world?.hatch?.note
					: undefined
	);
	// Drawn by the model's writer; shown as a picture, so nothing in it can run.
	const hatch = $derived(
		world?.hatch &&
			`data:image/svg+xml;charset=utf-8,${encodeURIComponent(
				`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${world.hatch.view_box}">${world.hatch.svg}</svg>`
			)}`
	);

	let drag: [number, number] | null = null;
	function down(event: PointerEvent) {
		drag = [event.clientX, event.clientY];
		(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
	}
	function move(event: PointerEvent) {
		if (!drag) return;
		const gain = view === 'cabin' ? 0.22 : 0.1;
		diver?.look(-(event.clientX - drag[0]) * gain, (event.clientY - drag[1]) * gain);
		drag = [event.clientX, event.clientY];
	}
	function arrows(event: KeyboardEvent) {
		const by = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, 4], ArrowDown: [0, -4] }[
			event.key
		];
		if (!by) return;
		event.preventDefault();
		diver?.look(by[0], by[1]);
	}

	function advance(seconds: number) {
		if (dwell > 0) {
			dwell -= seconds;
			return true;
		}
		const next = minutes[stopAt(minutes, minute) + 1] ?? dive.length;
		picked = Math.min(next, minute + seconds * RATE);
		if (picked >= next) dwell = DWELL;
		return picked < dive.length;
	}

	function toggle() {
		if (!play) return;
		if (play.playing) return play.stop();
		if (minute >= dive.length) picked = 0;
		dwell = 0;
		play.start();
	}

	function seek(to: number) {
		play?.stop();
		picked = to;
	}

	function step(by: -1 | 1) {
		const here = stopAt(minutes, minute);
		// Back from between two stops goes to the one just passed.
		const to = by < 0 && minute > minutes[here] + 0.5 ? here : here + by;
		seek(minutes[Math.min(minutes.length - 1, Math.max(0, to))]);
	}

	function fail() {
		play?.stop();
		diver?.destroy();
		diver = undefined;
		phase = 'failed';
		trouble = words.failed;
	}

	onMount(() => {
		let gone = false;
		less = matchMedia('(prefers-reduced-motion: reduce)').matches;
		play = playOf(advance, (on) => (playing = on), {
			request: (run) => requestAnimationFrame(run),
			cancel: (handle) => cancelAnimationFrame(handle)
		});
		const probe = document.createElement('canvas').getContext('webgl2');
		if (!probe) {
			trouble = words.noWebgl;
			return;
		}
		probe.getExtension('WEBGL_lose_context')?.loseContext();
		phase = 'loading';
		const start = async () => {
			const read = fetch(dataHref).then((response) => {
				if (!response.ok) throw new Error(`${dataHref}: ${response.status}`);
				return response.json() as Promise<SceneData>;
			});
			// A floor's own code is asked for as soon as the scene is read, while the viewer is still
			// coming. The reported floor's and the trench floor's the viewer asks for again, and has
			// it or says what failed.
			const floor = read.then((data) => {
				const kind = data.scene && floorOf(data.scene);
				if (kind === 'reported') void import('#lib/model/scene/plain/index.ts').catch(() => {});
				if (kind === 'trench') void import('#lib/model/scene/dsc/index.ts').catch(() => {});
				return data.scene?.rift ? import('#lib/model/scene/rift/index.ts') : undefined;
			});
			const [data, scene, rift] = await Promise.all([
				read,
				import('#lib/model/scene/index.ts'),
				floor
			]);
			await new Promise(requestAnimationFrame);
			if (gone) return;
			world = data.scene;
			diver = scene.createDiver(host!, data, {
				reducedMotion: less,
				small: matchMedia('(pointer: coarse), (max-width: 599px), (max-height: 599px)').matches,
				stops: dive.stops.map((one) => ({ id: one.id, feet: one.feet ?? 0 })),
				rift: rift?.createRift,
				onReady: () => (phase = 'ready'),
				onFail: fail,
				onLabels: (next) => (labels = next)
			});
		};
		start().catch((error: unknown) => {
			if (gone) return;
			console.warn(error);
			fail();
		});
		return () => {
			gone = true;
			play?.stop();
			diver?.destroy();
		};
	});

	$effect(() => {
		diver?.show({
			feet,
			lamps: stop.lamps,
			silt: stop.signs.includes('silt'),
			full,
			particles: moment?.particles ?? 'none',
			glimmer: moment?.glimmer ?? false,
			rings: moment?.rings ?? false,
			shot: stop.signs.includes('shot'),
			stop: stop.id,
			next: ahead.id,
			k: along
		});
	});
	$effect(() => {
		// The hatch is a drawing laid over the scene: what lies behind it is the window's view.
		diver?.see(view === 'hatch' ? 'window' : view);
	});
	$effect(() => {
		diver?.play(playing);
	});
</script>

<div
	class="mv-stage mv-sea"
	data-state={phase}
	role="group"
	aria-label={words.dive.sceneLabel(name)}
>
	{#if still && phase !== 'ready'}<img
			class="mv-still"
			{...imageAttrs(still.src, STILL_SIZES, true)}
			src={still.src}
			alt={still.alt}
		/>{/if}
	<div class="mv-host" bind:this={host}></div>

	{#if phase === 'ready' && view !== 'out'}
		{#if view === 'window' || view === 'hatch'}
			<div class={['mv-porthole', { 'mv-hatch': view === 'hatch' }]} aria-hidden="true">
				{#if view === 'hatch'}<img src={hatch} alt="" />{/if}
			</div>
		{/if}
		{#if view !== 'hatch'}
			<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
			<div
				class="mv-look"
				role="application"
				tabindex="0"
				aria-label={words.dive.look}
				onpointerdown={down}
				onpointermove={move}
				onpointerup={() => (drag = null)}
				onpointercancel={() => (drag = null)}
				onkeydown={arrows}
			></div>
		{/if}
		{#each labels as label (label.text)}
			<span class="mv-label" style:left="{label.x * 100}%" style:top="{label.y * 100}%"
				>{label.text}</span
			>
		{/each}
	{/if}

	{#if phase === 'ready'}
		{#if world?.window || world?.cabin}
			<div class="mv-from">
				<div role="group" aria-label={words.dive.from}>
					<button type="button" aria-pressed={side === 'out'} onclick={() => (chosen = 'out')}>
						{words.dive.outside}
					</button>
					<button
						type="button"
						aria-pressed={side === 'sphere'}
						onclick={() => (chosen = 'sphere')}
					>
						{words.dive.sphere}
					</button>
				</div>
				{#if side === 'sphere' && view !== 'hatch' && world.window && world.cabin}
					<div role="group" aria-label={words.dive.inside}>
						<button
							type="button"
							aria-pressed={inner === 'window'}
							onclick={() => (inner = 'window')}
						>
							{words.dive.window}
						</button>
						<button
							type="button"
							aria-pressed={inner === 'cabin'}
							onclick={() => (inner = 'cabin')}
						>
							{words.dive.cabin}
						</button>
					</div>
				{/if}
			</div>
		{/if}
		<div class="mv-gauge">
			<Gauge {feet} {full} craft={mark} metres={words.dive.metres(metres)} small={under} />
		</div>
		<div class="mv-foot">
			<!-- One line about the picture: what the view from inside is, or what of a drawn bottom is ours. -->
			{#if sideNote}<p class="mv-side">{sideNote}</p>
			{:else if drawn?.ours}<p class="mv-side">{drawn.ours}</p>{/if}
			<div class="mv-caption">
				<p>{line}</p>
				<!-- The whole of the stop, one step away: nothing said of it is left off the page. -->
				{#if line !== stop.text || stop.quote || seen || drawn?.outside}
					<button type="button" aria-expanded={more} onclick={() => (more = !more)}>
						{more ? words.dive.less : words.dive.more}
					</button>
					{#if more}
						<div class="mv-full">
							<p>{stop.text}</p>
							{#if seen}<p><Latin text={seen} /></p>{/if}
							{#if drawn?.outside}<p>{drawn.outside}</p>{/if}
							{#if linksStops(world)}
								{#each stop.told as one (one.label)}
									{#if one.href}<p><a href={one.href}>{one.label}</a></p>{/if}
								{/each}
							{/if}
							{#if stop.quote}
								<blockquote>
									<p>“{stop.quote.text}”</p>
									<cite>{stop.quote.by}</cite>
								</blockquote>
							{/if}
						</div>
					{/if}
				{/if}
			</div>
			<Player
				skin="sea"
				time={minute}
				length={dive.length}
				stops={minutes}
				stopNames={dive.stops.map((one) => one.title)}
				profile={dive.timeline}
				clock={clock || undefined}
				title={stop.title}
				playing={less || !timed ? null : playing}
				live
				names={{
					time: day.time,
					valueText: timed
						? day.valueText(clock, words.dive.metres(metres), stop.title)
						: `${words.dive.metres(metres)}, ${stop.title}`,
					previous: day.previous,
					next: day.next,
					play: day.play,
					pause: day.pause,
					replay: words.dive.replay
				}}
				onstep={step}
				onseek={seek}
				ontoggle={toggle}
			/>
		</div>
	{:else}
		<p class="mv-state" role="status">{phase === 'loading' ? words.dive.loading : trouble}</p>
	{/if}
</div>

<style>
	.mv-sea {
		position: relative;
		block-size: clamp(34rem, 100vh - 9rem, 56rem);
		margin-block: 16px 32px;
		border-radius: var(--radius-img);
		overflow: hidden;
		container-type: size;
		background: #04101c;
	}
	.mv-still,
	.mv-host {
		position: absolute;
		inset: 0;
		inline-size: 100%;
		block-size: 100%;
	}
	/* The square still is fitted whole, as on the craft's own stage. */
	.mv-still {
		object-fit: contain;
	}
	.mv-host :global(canvas) {
		display: block;
		inline-size: 100%;
		block-size: 100%;
		cursor: grab;
	}
	/* The one round window: everything round it is the sphere's wall. */
	.mv-porthole {
		--r: min(36cqw, 36cqh);
		position: absolute;
		inset: 0;
		pointer-events: none;
		background: radial-gradient(
			circle at 50% 50%,
			transparent var(--r),
			#101314 calc(var(--r) + 1px),
			#2b2f30 calc(var(--r) + 9px),
			#0d0f10 calc(var(--r) + 16px),
			#060708 calc(var(--r) * 1.35),
			#020303 calc(var(--r) * 2.4)
		);
	}
	.mv-porthole img {
		position: absolute;
		inset-block-start: calc(50% - var(--r));
		inset-inline-start: calc(50% - var(--r));
		inline-size: calc(var(--r) * 2);
		block-size: calc(var(--r) * 2);
		border-radius: 50%;
	}
	.mv-look {
		position: absolute;
		inset: 0;
		cursor: grab;
		touch-action: none;
	}
	.mv-look:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: -3px;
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
	.mv-from {
		position: absolute;
		inset-block-start: 16px;
		inset-inline-start: 20px;
		display: grid;
		justify-items: start;
		gap: 6px;
		max-inline-size: min(30rem, 55%);
	}
	.mv-from div {
		display: inline-flex;
		border: 1px solid rgb(230 244 247 / 0.26);
		border-radius: var(--radius-ctl);
		/* Solid enough that nothing of the cabin behind it reads through a button. */
		background: rgb(2 6 12 / 0.92);
		overflow: hidden;
	}
	.mv-from button {
		min-block-size: 44px;
		padding-inline: 14px;
		border: 0;
		background: transparent;
		color: var(--muted);
		font: 0.8rem var(--text-font);
		cursor: pointer;
	}
	.mv-from button[aria-pressed='true'] {
		background: rgb(230 244 247 / 0.18);
		color: var(--ink);
	}
	.mv-from button:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: -3px;
	}
	.mv-side {
		margin: 0 0 8px;
		max-inline-size: 70ch;
		font-size: 0.75rem;
		color: var(--muted);
		text-shadow: 0 1px 6px #000;
	}
	.mv-gauge {
		position: absolute;
		inset-inline-end: 24px;
		inset-block: 20px 190px;
		pointer-events: none;
	}
	.mv-foot {
		position: absolute;
		inset-inline: 0;
		inset-block-end: 0;
		padding: 56px 28px 18px;
		background: linear-gradient(transparent, rgb(2 6 12 / 0.82));
		pointer-events: none;
	}
	.mv-foot :global(.dl-player) {
		pointer-events: auto;
	}
	.mv-caption {
		margin: 0 0 34px;
		max-inline-size: 58ch;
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
		pointer-events: auto;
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
	.mv-full {
		pointer-events: auto;
		max-block-size: 14rem;
		overflow-y: auto;
		margin-block-start: 10px;
		padding: 12px 14px;
		border-radius: var(--radius-ctl);
		background: rgb(2 6 12 / 0.86);
		font-size: 0.98rem;
		text-shadow: none;
	}
	.mv-full blockquote {
		margin: 8px 0 0;
		color: var(--muted);
	}
	.mv-full cite {
		font-size: 0.8rem;
	}
	.mv-state {
		position: absolute;
		inset-block-end: 12px;
		inset-inline: 16px;
		margin: 0;
		color: var(--muted);
	}
	/* On a wide screen the stage is seen whole under the head of the page. */
	@media (min-width: 700px) {
		.mv-sea {
			block-size: clamp(32rem, 100vh - 18rem, 56rem);
		}
	}
	@media (max-width: 699px) {
		.mv-from {
			inset-block-start: 10px;
			inset-inline-start: 10px;
			max-inline-size: 62%;
		}
		.mv-from button {
			padding-inline: 9px;
			font-size: 0.72rem;
		}
		.mv-side {
			margin-inline: 6px;
			font-size: 0.68rem;
		}
		.mv-gauge {
			inset-inline-end: 12px;
			inset-block: 12px 250px;
		}
		.mv-foot {
			padding: 40px 10px 10px;
		}
		.mv-caption {
			margin: 0 6px 30px;
			font-size: 0.95rem;
		}
	}
</style>
