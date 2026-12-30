<!-- A drawing read place by place: it lays an upright line, or a dot, over the drawing it holds,
says what stands there, and speaks it. The drawing itself is left as it is. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { keyStep, reading } from './read.ts';

	let {
		label,
		count,
		place,
		find,
		say,
		page = 10,
		dot = false,
		follow = false,
		children
	}: {
		label: string;
		// How many places can be read.
		count: number;
		// Where a place stands, as shares of the drawing's width and height.
		place: (i: number) => { x: number; y?: number };
		// The place nearest a point of the drawing.
		find: (x: number, y: number) => number;
		// What stands there, a line for each thing.
		say: (i: number) => string[];
		page?: number;
		// A dot at the place where an upright line would say nothing.
		dot?: boolean;
		// For a tall drawing: what is read stands beside the finger, not at the top.
		follow?: boolean;
		children: Snippet;
	} = $props();

	let at = $state<number | null>(null);
	// Where the finger is, down the drawing.
	let down = $state(0);
	// A drawing near the top of the window has no room above it: what is read stands below.
	let root = $state<HTMLDivElement>();
	let below = $state(false);
	const settle = () => (below = !follow && root!.getBoundingClientRect().top < 190);
	const read = $derived(at === null || at >= count ? null : { ...place(at), lines: say(at) });
	const last = $derived(count ? say(count - 1).join('. ') : '');

	const behaviour = reading({
		at: (x, y) => {
			settle();
			down = y;
			at = find(x, y);
		},
		key: (key) => {
			const to = keyStep(at, count, key, page);
			if (to !== null) {
				settle();
				at = to;
			}
			return to !== null;
		},
		away: () => (at = null),
		held: () => at !== null
	});
</script>

<div class="reader" bind:this={root}>
	{@render children()}
	<div
		class="over"
		role="slider"
		tabindex="0"
		aria-label={label}
		aria-valuemin="0"
		aria-valuemax={Math.max(0, count - 1)}
		aria-valuenow={at ?? Math.max(0, count - 1)}
		aria-valuetext={read ? read.lines.join('. ') : last}
		{@attach behaviour}
	></div>
	{#if read}
		{#if dot}
			<i class="dot" style:left="{read.x * 100}%" style:top="{(read.y ?? 0) * 100}%"></i>
		{:else}
			<i class="line" style:left="{read.x * 100}%"></i>
		{/if}
		<!-- Above the drawing, or above the finger on a tall one; it shifts by its own width as it
		     goes, so that it never leaves the drawing's sides. -->
		<p
			class="said"
			style:left="{read.x * 100}%"
			style:top="{below ? 100 : follow ? down * 100 : 0}%"
			style:translate="{-read.x * 100}% {below ? '12px' : 'calc(-100% - 12px)'}"
			aria-hidden="true"
		>
			{#each read.lines as line, i (i)}<span>{line}</span>{/each}
		</p>
	{/if}
	<p class="vh" aria-live="polite">{read ? read.lines.join('. ') : ''}</p>
</div>

<style>
	.reader {
		position: relative;
	}
	.over {
		position: absolute;
		z-index: 1;
		inset: 0;
		/* A sideways finger reads; up or down still scrolls the page. */
		touch-action: pan-y;
		cursor: crosshair;
		user-select: none;
	}
	.over:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}
	.line,
	.dot,
	.said {
		position: absolute;
		z-index: 2;
		pointer-events: none;
	}
	.line {
		inset-block: 0;
		border-inline-start: 1px solid #fff;
	}
	.dot {
		inline-size: 11px;
		block-size: 11px;
		margin: -6px;
		border: 2px solid #06263f;
		border-radius: 50%;
		background: var(--accent);
	}
	.said {
		display: grid;
		inline-size: max-content;
		max-inline-size: min(100%, 34ch);
		margin: 0;
		padding: 6px 10px;
		border: 1px solid rgb(200 235 250 / 0.4);
		border-radius: 10px;
		background: rgb(6 38 70 / 0.94);
		color: #fff;
		font-size: 0.82rem;
		font-style: normal;
		line-height: 1.4;
		text-align: start;
	}
	.said span:first-child {
		font-weight: 500;
	}
</style>
