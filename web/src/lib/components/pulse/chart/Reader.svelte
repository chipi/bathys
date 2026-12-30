<!-- A drawing read place by place: it lays an upright line, or a dot, over the drawing it holds,
says what stands there, and speaks it. What is read never covers words: a small drawing has a line
of its own above it; on a large one it stands where there are none. The upright line breaks off
where it would cross a word. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { keyStep, reading } from './read.ts';
	import { meets, parts, spot, words } from './spot.ts';

	let {
		label,
		count,
		place,
		find,
		say,
		page = 10,
		dot = false,
		stand = 'line',
		rows = 2,
		shown = say,
		at = $bindable(null),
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
		// Where what is read stands: a line above the drawing, or a free place on it.
		stand?: 'line' | 'free';
		// How many lines of text the line above the drawing holds.
		rows?: number;
		// What that line shows, where the drawing itself shows the rest.
		shown?: (i: number) => string[];
		// The place read, for a drawing that shows it in its own words.
		at?: number | null;
		children: Snippet;
	} = $props();

	// Where the finger is, down the drawing.
	let down = $state(0);
	let drawing = $state<HTMLDivElement>();
	let box = $state<HTMLParagraphElement>();
	let where = $state<{ left: number; top: number } | null>(null);
	let segments = $state<[number, number][]>([]);
	const read = $derived(at === null || at >= count ? null : { ...place(at), lines: say(at) });
	const last = $derived(count ? say(count - 1).join('. ') : '');

	const behaviour = reading({
		at: (x, y) => {
			down = y;
			at = find(x, y);
		},
		key: (key) => {
			const to = keyStep(at, count, key, page);
			if (to !== null) at = to;
			return to !== null;
		},
		away: () => (at = null),
		held: () => at !== null
	});

	// A label under the dot steps back while the dot stands on it.
	let stepped: (HTMLElement | SVGElement)[] = [];
	function back() {
		for (const node of stepped) node.style.visibility = '';
		stepped = [];
	}

	$effect(() => {
		const now = read;
		back();
		if (!now || !drawing) return;
		const frame = drawing.getBoundingClientRect();
		const line = now.x * frame.width;
		const around = drawing.closest('section') ?? drawing.parentElement!.parentElement!;
		const found = words(around, frame);
		const boxes = found.map((w) => w.box);
		if (dot) {
			const at = { left: line - 7, top: (now.y ?? 0) * frame.height - 7, width: 14, height: 14 };
			for (const { node, box: w } of found) {
				if (!meets(at, w)) continue;
				(node as HTMLElement).style.visibility = 'hidden';
				stepped.push(node as HTMLElement);
			}
		} else {
			segments = parts(line, frame.height, boxes);
		}
		if (stand !== 'free' || !box) return;
		const size = { width: box.offsetWidth, height: box.offsetHeight };
		// Within the part of the drawing the window shows, under the page's bar.
		const room = {
			width: frame.width,
			height: frame.height,
			from: 64 - frame.top,
			to: window.innerHeight - frame.top
		};
		where = spot(room, size, line, down * frame.height, boxes);
	});
</script>

<div class="reader">
	{#if stand === 'line'}
		<p class="said fixed" style:min-block-size="{rows * 1.4}em" aria-hidden="true">
			{at !== null && read ? shown(at).join(' · ') : ''}
		</p>
	{/if}
	<div class="drawing" bind:this={drawing}>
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
				{#each segments as [top, bottom] (top)}
					<i
						class="line"
						style:left="{read.x * 100}%"
						style:top="{top}px"
						style:height="{bottom - top}px"
					></i>
				{/each}
			{/if}
			{#if stand !== 'line'}
				<p
					bind:this={box}
					class="said"
					style:left="{where?.left ?? 0}px"
					style:top="{where?.top ?? 0}px"
					aria-hidden="true"
				>
					{#each read.lines as line, i (i)}<span>{line}</span>{/each}
				</p>
			{/if}
		{/if}
	</div>
	<p class="vh" aria-live="polite">{read ? read.lines.join('. ') : ''}</p>
</div>

<style>
	.drawing {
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
	.drawing .said {
		position: absolute;
		z-index: 2;
		pointer-events: none;
	}
	.line {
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
		margin: 0;
		color: #fff;
		font-size: 0.78rem;
		font-style: normal;
		line-height: 1.4;
		text-align: start;
	}
	.fixed {
		padding-inline: var(--read-edge, 0);
		font-variant-numeric: tabular-nums;
	}
	.drawing .said {
		display: grid;
		inline-size: max-content;
		max-inline-size: min(100%, 30ch);
		padding: 6px 10px;
		border: 1px solid rgb(200 235 250 / 0.4);
		border-radius: 10px;
		background: rgb(6 38 70 / 0.94);
	}
	.said span:first-child {
		font-weight: 500;
	}
</style>
