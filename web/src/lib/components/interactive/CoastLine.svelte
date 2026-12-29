<!-- The coast's own series through the weeks of an edition: its scale from nought to its highest, the
highest sampled week named, and the week shown marked. It is also the range that moves the map. -->
<script lang="ts">
	import { interactive } from '#lib/strings/index.ts';

	let {
		weeks,
		index,
		valueText,
		live,
		onseek
	}: {
		weeks: { date: string; value: number }[];
		index: number;
		valueText: string;
		live: boolean;
		onseek: (week: number) => void;
	} = $props();

	const words = interactive.map;
	const short = new Intl.DateTimeFormat('en-GB', {
		day: 'numeric',
		month: 'short',
		year: 'numeric',
		timeZone: 'UTC'
	});
	const HEIGHT = 96;
	const TOP = 16;
	const FOOT = 16;
	const LEFT = 46;

	let width = $state(0);

	const top = $derived(weeks.reduce((at, one, k) => (one.value > weeks[at].value ? k : at), 0));
	const high = $derived(Math.max(0.1, weeks[top]?.value ?? 0));
	const low = $derived(Math.min(0, ...weeks.map((one) => one.value)));
	const plot = $derived(Math.max(1, width - LEFT - 8));
	const x = $derived((k: number) => LEFT + (k / Math.max(1, weeks.length - 1)) * plot);
	const y = $derived(
		(value: number) => TOP + ((high - value) / (high - low)) * (HEIGHT - TOP - FOOT)
	);
	const line = $derived(
		weeks.map((one, k) => `${k ? 'L' : 'M'}${x(k).toFixed(1)} ${y(one.value).toFixed(1)}`).join('')
	);
	const years = $derived(
		weeks.flatMap((one, k) =>
			k && one.date.slice(0, 4) === weeks[k - 1].date.slice(0, 4) ? [] : [k]
		)
	);
	const named = $derived(
		weeks.length
			? words.highest(words.degrees(high), short.format(new Date(`${weeks[top].date}T00:00:00Z`)))
			: ''
	);
	// The name stands on the side of its week that has the room.
	const late = $derived(x(top) > LEFT + plot / 2);

	function key(event: KeyboardEvent) {
		if (event.key !== 'PageUp' && event.key !== 'PageDown') return;
		event.preventDefault();
		onseek(index + (event.key === 'PageDown' ? -4 : 4));
	}
</script>

<div class="coast" bind:clientWidth={width}>
	{#if live && weeks.length}
		<svg {width} height={HEIGHT} aria-hidden="true">
			<line class="nought" x1={LEFT} x2={LEFT + plot} y1={y(0)} y2={y(0)} />
			<line class="ceiling" x1={LEFT} x2={LEFT + plot} y1={y(high)} y2={y(high)} />
			<text class="end" x={LEFT - 5} y={y(0) + 3}>0 °C</text>
			<text class="end" x={LEFT - 5} y={y(high) + 3}>{words.degrees(high).replace(' °C', '')}</text>
			{#each years as k (k)}
				<line class="tick" x1={x(k)} x2={x(k)} y1={HEIGHT - FOOT} y2={HEIGHT - FOOT + 4} />
				<text x={x(k) + 2} y={HEIGHT - 3}>{weeks[k].date.slice(0, 4)}</text>
			{/each}
			<path d={line} />
			<circle class="highest" cx={x(top)} cy={y(high)} r="4" />
			<text class={['name', { end: late }]} x={x(top) + (late ? -8 : 8)} y={TOP - 5}>{named}</text>
			<line class="now" x1={x(index)} x2={x(index)} y1={TOP} y2={HEIGHT - FOOT} />
			<circle class="dot" cx={x(index)} cy={y(weeks[index].value)} r="5" />
		</svg>
		<input
			type="range"
			min="0"
			max={weeks.length - 1}
			step="1"
			value={index}
			aria-label={words.week}
			aria-valuetext={valueText}
			style:left="{LEFT - 14}px"
			style:width="{plot + 28}px"
			oninput={(event) => onseek(Number(event.currentTarget.value))}
			onkeydown={key}
		/>
		<span class="vh">{named}</span>
	{/if}
</div>

<style>
	.coast {
		position: relative;
		height: 96px;
	}
	.coast:focus-within {
		outline: 3px solid #1b6fd1;
		outline-offset: 2px;
	}
	svg {
		display: block;
		font: 10px var(--text-font);
		fill: #4c4537;
	}
	.nought {
		stroke: #23272b;
		stroke-opacity: 0.6;
		stroke-width: 0.8;
	}
	.ceiling,
	.tick {
		stroke: #23272b;
		stroke-opacity: 0.3;
		stroke-width: 0.8;
	}
	path {
		fill: none;
		stroke: #a5341f;
		stroke-width: 1.4;
		stroke-linejoin: round;
	}
	.highest {
		fill: none;
		stroke: #23272b;
		stroke-width: 1.3;
	}
	.now {
		stroke: #23272b;
		stroke-width: 1;
	}
	.dot {
		fill: #a5341f;
		stroke: #f5f0e4;
		stroke-width: 1.5;
	}
	.name {
		font-weight: 600;
		fill: #23272b;
	}
	.end {
		text-anchor: end;
	}
	/* The range takes the pointer and the keys; what is seen of it is drawn above. */
	input {
		position: absolute;
		top: 0;
		bottom: 0;
		height: 100%;
		margin: 0;
		appearance: none;
		background: transparent;
		cursor: pointer;
		touch-action: pan-y;
		outline: none;
	}
	input::-webkit-slider-thumb {
		appearance: none;
		width: 28px;
		height: 96px;
		opacity: 0;
	}
	input::-moz-range-thumb {
		width: 28px;
		height: 96px;
		border: 0;
		opacity: 0;
	}
</style>
