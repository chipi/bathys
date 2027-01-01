<!-- The controls of a line of time, drawn as the line itself: a step to the stop before and after, play,
and a range lying on the depth of the dive. One component for a scene over the sea and for a figure on
its plate (`skin`). A figure with a scale of its own takes the buttons alone (`line={false}`). Presentation only: it holds no time and moves nothing itself. -->
<script lang="ts">
	import { downAt, fraction, nearest, path, type Profile } from './line.ts';

	interface Props {
		skin: 'sea' | 'plate';
		// False for the buttons alone: no line, no time and no stop's name.
		line?: boolean;
		time: number;
		length: number;
		stops: number[];
		// The stops' names, in their order: shown where the pointer is over one.
		stopNames?: string[];
		// [time, depth], depth growing downward. Without it the line is level.
		profile?: Profile;
		// The time in words, and a short line under it.
		clock?: string;
		note?: string;
		// The stop the reader is at, named above the thumb.
		title?: string;
		// Null where no play is offered, as under reduced motion.
		playing: boolean | null;
		// Draws nothing that would do nothing: false until scripts run.
		live: boolean;
		names: {
			time: string;
			valueText: string;
			previous: string;
			next: string;
			play: string;
			pause: string;
			// The play button's name at the end, where it starts the line again.
			replay?: string;
		};
		onstep: (by: -1 | 1) => void;
		// Asked only of a player with a line.
		onseek?: (time: number) => void;
		ontoggle: () => void;
	}

	let {
		skin,
		line = true,
		time,
		length,
		stops,
		stopNames,
		profile,
		clock,
		note,
		title,
		playing,
		live,
		names,
		onstep,
		onseek,
		ontoggle
	}: Props = $props();

	// Over the sea the controls stand back while the line plays and nothing is touched.
	const REST = 3000;
	let quiet = $state(false);
	let timer: ReturnType<typeof setTimeout> | undefined;
	function stir() {
		quiet = false;
		clearTimeout(timer);
		if (playing && skin === 'sea') timer = setTimeout(() => (quiet = true), REST);
	}
	$effect(() => {
		void playing;
		stir();
		return () => clearTimeout(timer);
	});

	let over = $state<number | null>(null);
	function hover(event: PointerEvent) {
		if (!stopNames?.length) return;
		const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
		over = nearest(stops, length, (event.clientX - box.left - 14) / (box.width - 28));
	}

	function key(event: KeyboardEvent) {
		if (event.key !== 'PageUp' && event.key !== 'PageDown') return;
		event.preventDefault();
		onstep(event.key === 'PageDown' ? 1 : -1);
	}

	const ended = $derived(time >= length && !playing);
	const playName = $derived(
		playing ? names.pause : ended && names.replay ? names.replay : names.play
	);
	// A place along the line, clear of half a thumb at each end.
	const across = (at: number) => `calc(14px + (100% - 28px) * ${fraction(at, length)})`;
	const down = (at: number) => `calc(8px + (100% - 16px) * ${downAt(profile, at)})`;
</script>

<svelte:window onpointermove={stir} ontouchstart={stir} onkeydown={stir} />

<div
	class={['dl-player', `dl-${skin}`, { 'dl-live': live, 'dl-quiet': quiet, 'dl-bare': !line }]}
	role="group"
	aria-label={names.time}
	onfocusin={stir}
>
	<div class="dl-buttons">
		<button
			type="button"
			aria-label={names.previous}
			disabled={time <= 0}
			onclick={() => onstep(-1)}
		>
			<svg viewBox="0 0 28 28" width="28" height="28" aria-hidden="true" class="dl-back">
				<path d="m10 8.5 7 5.5-7 5.5M19.5 8.5v11" />
			</svg>
			<span class="dl-tip" aria-hidden="true">{names.previous}</span>
		</button>
		{#if playing !== null}
			<button
				type="button"
				class="dl-play"
				aria-label={playName}
				aria-pressed={playing}
				onclick={ontoggle}
			>
				<svg viewBox="0 0 36 36" width="36" height="36" aria-hidden="true">
					<circle cx="18" cy="18" r="17" />
					{#if playing}
						<path class="dl-bars" d="M14.5 12.5v11M21.5 12.5v11" />
					{:else if ended && names.replay}
						<path d="M12.6 16a6 6 0 1 1 .3 5.2M11.4 11.6l1.1 4.7 4.6-1.1" />
					{:else}
						<path class="dl-solid" d="M14.5 11.8 25 18l-10.5 6.2z" />
					{/if}
				</svg>
				<span class="dl-tip" aria-hidden="true">{playName}</span>
			</button>
		{/if}
		<button
			type="button"
			aria-label={names.next}
			disabled={time >= length}
			onclick={() => onstep(1)}
		>
			<svg viewBox="0 0 28 28" width="28" height="28" aria-hidden="true">
				<path d="m10 8.5 7 5.5-7 5.5M19.5 8.5v11" />
			</svg>
			<span class="dl-tip" aria-hidden="true">{names.next}</span>
		</button>
	</div>

	{#if line && clock}
		<p class="dl-clock">
			<span class="dl-time">{clock}</span>
			{#if note}<span class="dl-note">{note}</span>{/if}
		</p>
	{/if}

	{#if line}
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<div class="dl-line" onpointermove={hover} onpointerleave={() => (over = null)}>
			{#if title}
				<p class="dl-title" style:--at={fraction(time, length)} aria-hidden="true">
					{title}
				</p>
			{/if}
			<svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
				<path class="dl-whole" d={path(profile, length, length)} />
				<path class="dl-passed" d={path(profile, length, time)} />
			</svg>
			{#each stops as stop, index (index)}
				<i
					class={['dl-stop', { 'dl-passed': stop <= time }]}
					style:left={across(stop)}
					style:top={down(stop)}
				></i>
			{/each}
			<input
				type="range"
				min="0"
				max={length}
				step="1"
				value={Math.round(time)}
				aria-label={names.time}
				aria-valuetext={names.valueText}
				oninput={(event) => onseek?.(Number(event.currentTarget.value))}
				onkeydown={key}
			/>
			<i class="dl-thumb" style:left={across(time)} style:top={down(time)}></i>
			{#if over !== null && stopNames?.[over]}
				<span
					class="dl-tip dl-stop-tip"
					style:--at={fraction(stops[over], length)}
					style:left={across(stops[over])}
					aria-hidden="true">{stopNames[over]}</span
				>
			{/if}
		</div>
	{/if}
</div>

<style>
	.dl-player {
		container-type: inline-size;
		display: grid;
		grid-template-columns: auto auto minmax(0, 1fr);
		grid-template-areas: 'buttons clock line';
		align-items: center;
		column-gap: 12px;
		visibility: hidden;
		font-variant-numeric: tabular-nums;
	}
	.dl-player.dl-live {
		visibility: visible;
	}
	.dl-sea {
		--pl-ink: #e6f4f7;
		--pl-muted: #9db3bf;
		--pl-hair: rgb(230 244 247 / 0.28);
		--pl-accent: #f2b84b;
		--pl-ground: #050b14;
		--pl-time: var(--display-font);
		--pl-weight: 300;
		color: var(--pl-ink);
	}
	.dl-plate {
		--pl-ink: #23262b;
		--pl-muted: #5d594f;
		--pl-hair: rgb(35 38 43 / 0.3);
		--pl-accent: #a5341f;
		--pl-ground: #f4efe4;
		--pl-time: 'Source Serif 4', serif;
		--pl-weight: 600;
		color: var(--pl-ink);
	}
	.dl-buttons {
		grid-area: buttons;
		display: flex;
		justify-content: center;
	}
	button {
		position: relative;
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		padding: 0;
		border: 0;
		border-radius: var(--radius-ctl);
		background: transparent;
		color: inherit;
		font: inherit;
		cursor: pointer;
	}
	button svg {
		fill: none;
		stroke: currentcolor;
		stroke-width: 1.3;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	button svg.dl-back {
		transform: scaleX(-1);
	}
	.dl-play {
		border-radius: 50%;
	}
	.dl-solid {
		fill: currentcolor;
		stroke-width: 1.6;
	}
	.dl-bars {
		stroke-width: 2.4;
	}
	button:hover:not(:disabled),
	.dl-play[aria-pressed='true'] {
		color: var(--pl-accent);
	}
	button:active:not(:disabled) {
		background: var(--pl-hair);
		color: var(--pl-accent);
	}
	button:focus-visible {
		outline: 2px solid var(--pl-accent);
		outline-offset: 1px;
	}
	button:disabled {
		color: var(--pl-hair);
		cursor: default;
	}
	.dl-tip {
		position: absolute;
		bottom: calc(100% + 2px);
		left: 50%;
		translate: -50% 0;
		padding: 3px 8px;
		border-radius: 4px;
		background: var(--pl-ink);
		color: var(--pl-ground);
		font-size: 0.72rem;
		white-space: nowrap;
		pointer-events: none;
		visibility: hidden;
		z-index: 2;
	}
	button:hover .dl-tip,
	button:focus-visible .dl-tip,
	.dl-stop-tip {
		visibility: visible;
	}
	.dl-clock {
		grid-area: clock;
		display: grid;
		gap: 2px;
		margin: 0;
		min-width: 5.2rem;
	}
	.dl-time {
		font: var(--pl-weight) 1.85rem/1 var(--pl-time);
	}
	.dl-note {
		color: var(--pl-muted);
		font-size: 0.78rem;
	}
	.dl-line {
		grid-area: line;
		position: relative;
		height: 64px;
	}
	.dl-line > svg {
		position: absolute;
		inset: 8px 14px;
		width: calc(100% - 28px);
		height: calc(100% - 16px);
		overflow: visible;
		fill: none;
	}
	.dl-line > svg path {
		vector-effect: non-scaling-stroke;
	}
	.dl-whole {
		stroke: var(--pl-hair);
		stroke-width: 1.25;
	}
	.dl-passed {
		stroke: var(--pl-accent);
		stroke-width: 2;
	}
	.dl-stop,
	.dl-thumb {
		position: absolute;
		translate: -50% -50%;
		border-radius: 50%;
		pointer-events: none;
	}
	.dl-stop {
		width: 5px;
		height: 5px;
		background: var(--pl-ground);
		box-shadow: 0 0 0 1px var(--pl-muted);
	}
	.dl-stop.dl-passed {
		background: var(--pl-accent);
		box-shadow: 0 0 0 1px var(--pl-accent);
	}
	.dl-thumb {
		width: 14px;
		height: 14px;
		background: var(--pl-ground);
		border: 2px solid var(--pl-accent);
	}
	/* The range takes the pointer and the keys; what is seen of it is drawn above and below. */
	input {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		margin: 0;
		appearance: none;
		background: transparent;
		cursor: pointer;
		touch-action: pan-y;
	}
	input::-webkit-slider-thumb {
		appearance: none;
		width: 28px;
		height: 44px;
		opacity: 0;
	}
	input::-moz-range-thumb {
		width: 28px;
		height: 44px;
		border: 0;
		opacity: 0;
	}
	input:focus-visible {
		outline: none;
	}
	input:focus-visible + .dl-thumb {
		outline: 2px solid var(--pl-accent);
		outline-offset: 3px;
	}
	.dl-title {
		position: absolute;
		bottom: 100%;
		/* It follows the thumb and never leaves the line: it starts where the line does at the start
		   and ends where it does at the end. */
		left: calc(var(--at) * 100%);
		translate: calc(var(--at) * -100%) 0;
		margin: 0;
		max-width: 100%;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-size: 0.875rem;
		font-weight: 600;
		pointer-events: none;
	}
	/* A stop's name stays on the stage: it starts at the first stop and ends at the last. */
	.dl-stop-tip {
		bottom: 100%;
		translate: calc(var(--at) * -100%) 0;
	}
	/* The first button stands at the edge of a phone: its bubble starts where it does. */
	.dl-sea .dl-buttons button:first-child .dl-tip {
		left: 0;
		translate: none;
	}
	/* The controls stand back; the time and the stop's name stay readable. */
	.dl-quiet .dl-buttons,
	.dl-quiet .dl-line > svg,
	.dl-quiet .dl-stop {
		opacity: 0.35;
	}
	@media (prefers-reduced-motion: reduce) {
		.dl-player {
			transition: none;
		}
		.dl-quiet .dl-buttons,
		.dl-quiet .dl-line > svg,
		.dl-quiet .dl-stop {
			opacity: 1;
		}
	}
	/* The buttons alone take their own width. */
	.dl-bare {
		display: inline-flex;
		container-type: normal;
	}
	/* A phone: over the sea one row, the time said by the title; on the plate the time above, the line,
	   then the buttons. */
	@container (max-width: 560px) {
		.dl-sea > .dl-clock {
			display: none;
		}
		.dl-sea > .dl-line {
			grid-column: 2 / -1;
			height: 44px;
		}
		.dl-plate > .dl-clock {
			grid-column: 1 / -1;
			grid-row: 1;
			display: flex;
			align-items: baseline;
			gap: 10px;
		}
		.dl-plate > .dl-line {
			grid-column: 1 / -1;
			grid-row: 2;
			height: 52px;
			margin-top: 20px;
		}
		.dl-plate > .dl-buttons {
			grid-column: 1 / -1;
			grid-row: 3;
		}
	}
</style>
