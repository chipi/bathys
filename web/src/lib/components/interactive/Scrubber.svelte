<!-- A figure's one line of time or depth: a range with its stops, the steps from one to the next and,
where the reader has not asked for less motion, play (UXS-012). -->
<script lang="ts">
	import { onMount } from 'svelte';
	import { player, type Player } from './play.ts';

	interface Props {
		value: number;
		max: number;
		stops: number[];
		label: string;
		valueText: string;
		// How long the whole line takes to play.
		seconds: number;
		words: { previous: string; next: string; play: string; pause: string };
		onchange: (value: number) => void;
	}

	let { value, max, stops, label, valueText, seconds, words, onchange }: Props = $props();

	let live = $state(false);
	let still = $state(false);
	let playing = $state(false);
	let run: Player | undefined;
	let at = 0;

	const previous = $derived(stops.findLast((stop) => stop < value - 0.5));
	const next = $derived(stops.find((stop) => stop > value + 0.5));

	function go(to: number) {
		run?.stop();
		onchange(Math.max(0, Math.min(max, to)));
	}

	function press() {
		if (!run) return;
		if (run.playing) {
			run.stop();
			return;
		}
		at = value >= max ? 0 : value;
		onchange(at);
		run.start();
	}

	function key(event: KeyboardEvent) {
		if (event.key !== 'PageUp' && event.key !== 'PageDown') return;
		event.preventDefault();
		go((event.key === 'PageDown' ? next : previous) ?? (event.key === 'PageDown' ? max : 0));
	}

	onMount(() => {
		const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
		const moved = () => {
			still = motion.matches;
			if (still) run?.stop();
		};
		run = player(
			(passed) => {
				at = Math.min(max, at + (passed * max) / seconds);
				onchange(at);
				return at < max;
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
</script>

<div class={['scrubber', { live }]}>
	<div class="slide">
		<input
			type="range"
			min="0"
			{max}
			step="1"
			value={Math.round(value)}
			aria-label={label}
			aria-valuetext={valueText}
			oninput={(event) => go(Number(event.currentTarget.value))}
			onkeydown={key}
		/>
		<div class="ticks" aria-hidden="true">
			{#each stops as stop (stop)}
				<i style:left="calc(14px + (100% - 28px) * {stop / max})"></i>
			{/each}
		</div>
	</div>
	<div class="buttons">
		<button type="button" onclick={() => go(previous ?? 0)} disabled={value <= 0}>
			{words.previous}
		</button>
		{#if !still}
			<button type="button" class="play" aria-pressed={playing} onclick={press}>
				{playing ? words.pause : words.play}
			</button>
		{/if}
		<button type="button" onclick={() => go(next ?? max)} disabled={value >= max}>
			{words.next}
		</button>
	</div>
</div>

<style>
	.scrubber {
		visibility: hidden;
	}
	.scrubber.live {
		visibility: visible;
	}
	input {
		width: 100%;
		height: 44px;
		margin: 0;
		appearance: none;
		background: linear-gradient(currentcolor, currentcolor) center / 100% 2px no-repeat;
		cursor: pointer;
		touch-action: pan-y;
	}
	input::-webkit-slider-thumb {
		appearance: none;
		width: 28px;
		height: 28px;
		border-radius: 50%;
		border: 3px solid #a5341f;
		background: #f5f0e4;
	}
	input::-moz-range-thumb {
		width: 22px;
		height: 22px;
		border-radius: 50%;
		border: 3px solid #a5341f;
		background: #f5f0e4;
	}
	input:focus-visible,
	button:focus-visible {
		outline: 3px solid #1b6fd1;
		outline-offset: 2px;
	}
	.ticks {
		position: relative;
		height: 8px;
		margin-top: -10px;
		pointer-events: none;
	}
	.ticks i {
		position: absolute;
		width: 1px;
		height: 8px;
		background: currentcolor;
	}
	.buttons {
		display: flex;
		gap: 8px;
		margin-top: 10px;
	}
	button {
		flex: 1 1 0;
		min-height: 46px;
		padding-inline: 6px;
		border: 1px solid #23272b;
		border-radius: 8px;
		background: transparent;
		color: inherit;
		font: 600 14px var(--text-font);
		cursor: pointer;
	}
	button:hover {
		border-color: #8e2b19;
	}
	button[aria-pressed='true'] {
		background: #23272b;
		color: #f5f0e4;
	}
	button:disabled {
		opacity: 0.45;
		cursor: default;
	}
</style>
