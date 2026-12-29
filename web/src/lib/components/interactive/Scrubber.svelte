<!-- The controls of a line of time: the range with its stops, a step to the one before and after, and
play (UXS-012). Presentation only, so that another look can take its place: it holds no time and moves
nothing itself. -->
<script lang="ts">
	interface Props {
		time: number;
		length: number;
		stops: number[];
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
		};
		onstep: (by: -1 | 1) => void;
		onseek: (time: number) => void;
		ontoggle: () => void;
	}

	let { time, length, stops, playing, live, names, onstep, onseek, ontoggle }: Props = $props();

	function key(event: KeyboardEvent) {
		if (event.key !== 'PageUp' && event.key !== 'PageDown') return;
		event.preventDefault();
		onstep(event.key === 'PageDown' ? 1 : -1);
	}
</script>

<div class={['scrubber', { live }]}>
	<div class="slide">
		<input
			type="range"
			min="0"
			max={length}
			step="1"
			value={Math.round(time)}
			aria-label={names.time}
			aria-valuetext={names.valueText}
			oninput={(event) => onseek(Number(event.currentTarget.value))}
			onkeydown={key}
		/>
		<div class="ticks" aria-hidden="true">
			{#each stops as stop (stop)}
				<i style:left="calc(14px + (100% - 28px) * {stop / length})"></i>
			{/each}
		</div>
	</div>
	<div class="buttons">
		<button type="button" onclick={() => onstep(-1)} disabled={time <= 0}>
			{names.previous}
		</button>
		{#if playing !== null}
			<button type="button" class="play" aria-pressed={playing} onclick={ontoggle}>
				{playing ? names.pause : names.play}
			</button>
		{/if}
		<button type="button" onclick={() => onstep(1)} disabled={time >= length}>
			{names.next}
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
