<!-- A dive on a section: the drawing, the line of time, and what happened at the moment shown
(UXS-014). The page is built at the moment the craft reached the floor, and stands without scripts. -->
<script lang="ts">
	import { imageAttrs } from '#lib/pictures.ts';
	import { onMount } from 'svelte';
	import { interactive } from '#lib/strings/index.ts';
	import Controls from '../player/Player.svelte';
	import Alternative from './Alternative.svelte';
	import { player, type Player } from './play.ts';
	import { barAt, clockOf, metresOf, stopAt, valueAt } from './section.ts';
	import SectionDrawing from './SectionDrawing.svelte';
	import type { SectionView, Stop } from './types.ts';

	let { section }: { section: SectionView } = $props();

	const words = interactive.section;
	// Where the reader has put the line of time; until then, the moment the page is built at.
	let picked = $state<number | null>(null);
	const minute = $derived(picked ?? section.rest);

	const minutes = $derived(section.stops.map((stop) => stop.minute));
	const index = $derived(stopAt(minutes, minute));
	const stop = $derived(section.stops[index]);
	const feet = $derived(valueAt(section.timeline, minute));
	const depthText = (value: number) => (value < 1 ? words.surface : words.about(metresOf(value)));
	const clock = $derived(clockOf(section.start, minute));
	const pressure = $derived(words.pressure(barAt(section.pressure, feet)));
	const recorded = $derived(
		Math.abs(minute - stop.minute) < 0.5 && !stop.workedClock && !stop.workedDepth
	);

	// How long the whole day takes to play.
	const seconds = 40;
	let live = $state(false);
	let still = $state(false);
	let playing = $state(false);
	let run: Player | undefined;

	// A hand on the controls stops the play.
	function seek(to: number) {
		run?.stop();
		picked = Math.max(0, Math.min(section.length, to));
	}

	function step(by: -1 | 1) {
		const to =
			by < 0
				? (minutes.findLast((m) => m < minute - 0.5) ?? 0)
				: (minutes.find((m) => m > minute + 0.5) ?? section.length);
		seek(to);
	}

	function toggle() {
		if (!run) return;
		if (run.playing) {
			run.stop();
			return;
		}
		picked = minute >= section.length ? 0 : minute;
		run.start();
	}

	onMount(() => {
		const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
		const moved = () => {
			still = motion.matches;
			if (still) run?.stop();
		};
		run = player(
			(passed) => {
				picked = Math.min(section.length, minute + (passed * section.length) / seconds);
				return picked < section.length;
			},
			(now) => (playing = now),
			{
				request: (tick) => requestAnimationFrame(tick),
				cancel: (handle) => cancelAnimationFrame(handle)
			}
		);
		motion.addEventListener('change', moved);
		moved();
		live = true;
		return () => {
			run?.stop();
			motion.removeEventListener('change', moved);
		};
	});

	// The floor is reached at the first moment of the greatest depth and left at the last.
	const atFloor = $derived(
		section.timeline.filter(([, feet]) => feet === Math.max(...section.timeline.map((p) => p[1])))
	);
	const landed = $derived(atFloor[0][0]);
	const left = $derived(atFloor[atFloor.length - 1][0]);

	const when = (one: Stop) => (one.workedClock ? words.workedClock(one.clock) : one.clock);
	const deep = (one: Stop) => {
		if (one.feet === undefined) return words.noDepth;
		if (!one.feet) return words.surface;
		const said = `${words.about(metresOf(one.feet))} (${words.feet(one.feet)})`;
		return one.workedDepth ? `${said}, ${words.worked}` : said;
	};
</script>

{#snippet told(one: Stop)}
	<p class="when">{when(one)} · {deep(one)}</p>
	<p>{one.text}</p>
	{#if one.quote}
		<blockquote>
			<p>“{one.quote.text}”</p>
			<footer>{one.quote.by}</footer>
		</blockquote>
	{/if}
	<p class="from">
		{words.told}:
		{#each one.told as from, k (k)}
			{#if k};
			{/if}
			{#if from.href}<a href={from.href}>{from.label}</a>{:else}{from.label}{/if}
		{/each}
	</p>
{/snippet}

<div class="ifig-section">
	<p class="vh">{section.alt}</p>
	<div class="stage">
		<div class="drawing">
			<div class="narrow">
				<SectionDrawing {section} layout="narrow" {minute} label={words.cut} />
			</div>
			<div class="wide">
				<SectionDrawing {section} layout="wide" {minute} label={words.cut} />
			</div>
			<div class="controls">
				<Controls
					skin="plate"
					time={minute}
					length={section.length}
					stops={minutes}
					stopNames={section.stops.map((one) => one.title)}
					profile={section.timeline}
					{clock}
					note={depthText(feet)}
					title={stop.title}
					playing={still ? null : playing}
					{live}
					names={{
						time: words.time,
						valueText: words.valueText(clock, depthText(feet), stop.title),
						previous: words.previous,
						next: words.next,
						play: words.play,
						pause: words.pause,
						replay: words.replay
					}}
					onstep={step}
					onseek={seek}
					ontoggle={toggle}
				/>
			</div>
		</div>

		<div class="panel">
			<!-- First in the page, so that a phone has the stop's words right under the line of time. -->
			<div class="words">
				<p class="count">{words.stop(index + 1, section.stops.length)}</p>
				<h2>{stop.title}</h2>
				{@render told(stop)}
			</div>
			<div class="moment">
				<p class="now">
					<strong>{clock}</strong>
					<span>{depthText(feet)}</span>
					<span>{pressure}</span>
					<em>{recorded ? words.recorded : words.worked}</em>
				</p>
				{#if section.craft.src}
					<img
						{...imageAttrs(section.craft.src, '320px')}
						src={section.craft.src}
						alt={section.craft.alt}
						loading="lazy"
					/>
				{/if}
			</div>
		</div>
	</div>

	<p class="unseen">{words.unseen(section.profile.km)}</p>
	<p class="unseen">{words.spans(words.spent(landed), words.spent(section.length - left))}</p>

	<Alternative summary={words.stops(section.stops.length)}>
		<ol>
			{#each section.stops as one (one.id)}
				<li>
					<h3>{one.title}</h3>
					{@render told(one)}
				</li>
			{/each}
		</ol>
	</Alternative>
</div>

<style>
	.ifig-section {
		--serif: 'Source Serif 4', Georgia, serif;
		background: #f5f0e4;
		color: #23272b;
		border-radius: 10px;
		padding: 12px;
	}
	.ifig-section :global(a) {
		color: #1f4f80;
	}
	.stage {
		display: grid;
		gap: 16px;
	}
	.drawing {
		min-width: 0;
	}
	.wide {
		display: none;
	}
	.unseen {
		font: italic 400 0.9rem/1.4 var(--serif);
		margin: 4px 0 10px;
	}
	/* Room above the line for the stop's name. */
	.controls {
		padding-top: 24px;
	}
	.panel {
		border: 1px solid #23272b;
		outline: 1px solid rgb(35 39 43 / 0.35);
		outline-offset: 3px;
		margin: 4px;
		padding: 12px 14px;
		display: flex;
		flex-direction: column;
		align-self: start;
		overflow-wrap: break-word;
	}
	.now {
		margin: 0 0 10px;
		padding-bottom: 8px;
		border-bottom: 1px solid rgb(35 39 43 / 0.3);
		font-variant-numeric: tabular-nums;
	}
	.now strong {
		display: block;
		font: 600 2rem/1.05 var(--serif);
	}
	.now span,
	.now em {
		display: block;
		font-size: 0.85rem;
	}
	.now em {
		font-style: normal;
		opacity: 0.8;
	}
	.moment img {
		width: 100%;
		max-width: 320px;
		height: auto;
		margin: 0 auto 8px;
	}
	.count {
		margin: 0;
		font-size: 0.75rem;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}
	h2 {
		font: 600 1.25rem/1.2 var(--serif);
		margin: 4px 0;
	}
	h3 {
		font: 600 1.05rem/1.2 var(--serif);
		margin: 14px 0 2px;
	}
	.when,
	.from {
		font-size: 0.8rem;
		margin: 0 0 8px;
	}
	blockquote {
		margin: 0 0 10px;
	}
	blockquote p {
		font: italic 400 1rem/1.45 var(--serif);
		margin: 0;
	}
	blockquote footer {
		font-size: 0.8rem;
		font-weight: 600;
		margin-top: 2px;
	}
	p {
		font-family: var(--text-font);
	}
	@media (min-width: 960px) {
		.stage {
			grid-template-columns: minmax(0, 1fr) 320px;
		}
		.narrow {
			display: none;
		}
		.wide {
			display: block;
		}
		/* Beside the plate the moment reads first, as the eye meets it. */
		.moment {
			order: -1;
		}
	}
</style>
