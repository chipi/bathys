<!-- The small world map in the corner: the line of the cut, and where a reader draws one. -->
<script lang="ts">
	import { slow as words } from '#lib/strings/pulse-slow.ts';
	import { MAP, paintMap } from './paint.ts';
	import { bound, movedBy, walk, type Cut, type Point } from './slow.ts';

	let {
		relief,
		colour,
		line,
		probe,
		ondraw,
		oncancel
	}: {
		relief: { height: Uint8Array; rows: number; cols: number } | null;
		colour: ((lat: number, lon: number) => [number, number, number] | null) | null;
		line: Point[];
		probe: Point | null;
		// `done` is false while the pointer is down.
		ondraw: (line: Point[], done: boolean, moved?: Cut['moved']) => void;
		oncancel: () => void;
	} = $props();

	const W = 880;
	const H = (W * MAP.span) / 360;
	const scale = W / 360;
	const mx = (lon: number) => ((((lon - MAP.left) % 360) + 360) % 360) * scale;
	const my = (lat: number) => (MAP.north - lat) * scale;

	let canvas = $state<HTMLCanvasElement>();
	let frame = $state<HTMLDivElement>();
	$effect(() => {
		if (!canvas || !relief || !colour) return;
		const map = paintMap(relief.height, relief.rows, relief.cols, 440, colour);
		canvas.width = map.width;
		canvas.height = map.height;
		canvas.getContext('2d')!.putImageData(new ImageData(map.data, map.width, map.height), 0, 0);
	});

	const path = $derived.by(() => {
		let d = '';
		let last: number | null = null;
		for (const [lat, lon] of walk(line, 200).points) {
			const x = mx(lon);
			d += `${last === null || Math.abs(x - last) > W / 3 ? 'M' : 'L'}${x.toFixed(1)} ${my(lat).toFixed(1)}`;
			last = x;
		}
		return d;
	});
	const ends = $derived([line[0], line.at(-1)!]);

	const geo = (event: PointerEvent): Point => {
		const box = frame!.getBoundingClientRect();
		const x = ((event.clientX - box.left) / box.width) * 360;
		const y = ((event.clientY - box.top) / box.height) * MAP.span;
		return bound([MAP.north - y, x + MAP.left]);
	};

	let drag: number | null = null;
	let drawn: Point[] = [];
	// A press that is not yet a line: a tap draws nothing, and a finger moving up or down scrolls
	// the page.
	let pressed: { x: number; y: number; at: Point; touch: boolean } | null = null;
	function begin(event: PointerEvent, end: number, line: Point[]) {
		drag = end;
		drawn = line;
		frame!.setPointerCapture(event.pointerId);
	}
	function down(event: PointerEvent) {
		const handle = (event.target as Element).closest<SVGGElement>('[data-end]');
		if (handle) {
			event.preventDefault();
			begin(event, Number(handle.dataset.end), [ends[0], ends[1]]);
		} else {
			const touch = event.pointerType === 'touch';
			pressed = { x: event.clientX, y: event.clientY, at: geo(event), touch };
		}
	}
	function move(event: PointerEvent) {
		if (pressed) {
			const dx = Math.abs(event.clientX - pressed.x);
			const dy = Math.abs(event.clientY - pressed.y);
			if (Math.hypot(dx, dy) < 8) return;
			if (!pressed.touch || dx > dy) begin(event, 1, [pressed.at, pressed.at]);
			pressed = null;
		}
		if (drag === null) return;
		drawn[drag] = geo(event);
		if (walk(drawn, 2).km > 100) ondraw([drawn[0], drawn[1]], false);
	}
	function up() {
		pressed = null;
		if (drag === null) return;
		drag = null;
		if (walk(drawn, 2).km > 100) ondraw([drawn[0], drawn[1]], true);
		else oncancel();
	}
	function cancel() {
		pressed = null;
		drag = null;
		oncancel();
	}
	// A finger on an end moves that end and not the page: this has to be said before the browser
	// starts to scroll.
	const held = (node: HTMLElement) => {
		const stop = (event: TouchEvent) => {
			if ((event.target as Element).closest('[data-end]')) event.preventDefault();
		};
		node.addEventListener('touchstart', stop, { passive: false });
		return () => node.removeEventListener('touchstart', stop);
	};
	function key(event: KeyboardEvent, end: number) {
		const step = event.shiftKey ? 10 : 2;
		const by = {
			ArrowUp: [step, 0],
			ArrowDown: [-step, 0],
			ArrowLeft: [0, -step],
			ArrowRight: [0, step]
		}[event.key];
		if (!by) return;
		event.preventDefault();
		const next: Point[] = [ends[0], ends[1]];
		const asked: Point = [next[end][0] + by[0], next[end][1] + by[1]];
		next[end] = bound(asked);
		ondraw(next, true, movedBy([asked]));
	}
</script>

<div
	class="map"
	bind:this={frame}
	role="group"
	aria-label={words.map.title}
	onpointerdown={down}
	onpointermove={move}
	onpointerup={up}
	onpointercancel={cancel}
	{@attach held}
>
	<canvas bind:this={canvas} width="440" height="178" aria-hidden="true"></canvas>
	<svg viewBox="0 0 {W} {H}">
		<path class="under" d={path} />
		<path class="line" d={path} />
		{#each ends as end, i (i)}
			<g
				class="end"
				data-end={i}
				tabindex="0"
				role="slider"
				aria-label={i ? words.map.end : words.map.start}
				aria-valuenow={Math.round(end[0])}
				aria-valuetext={words.position(end[0], end[1])}
				onkeydown={(event) => key(event, i)}
				transform="translate({mx(end[1])} {my(end[0])})"
			>
				<circle class="hit" r="60" />
				<circle class="dot" r="13" />
			</g>
		{/each}
		{#if probe}<circle class="probe" cx={mx(probe[1])} cy={my(probe[0])} r="12" />{/if}
	</svg>
</div>

<style>
	.map {
		position: relative;
		overflow: hidden;
		border: 1px solid rgb(220 245 255 / 0.5);
		border-radius: 10px;
		aspect-ratio: 360 / 146;
		background: #0b2a44;
		cursor: crosshair;
		touch-action: pan-y;
		user-select: none;
	}
	canvas,
	svg {
		position: absolute;
		inset: 0;
		inline-size: 100%;
		block-size: 100%;
	}
	.under {
		fill: none;
		stroke: rgb(6 38 63 / 0.6);
		stroke-width: 12;
	}
	.line {
		fill: none;
		stroke: #fff;
		stroke-width: 6;
	}
	.end {
		cursor: grab;
		outline: none;
	}
	.hit {
		fill: transparent;
	}
	.dot {
		fill: #fff;
		stroke: #0a3a5c;
		stroke-width: 4;
	}
	.end:focus-visible .dot {
		stroke: var(--accent);
		stroke-width: 8;
	}
	.probe {
		fill: var(--accent);
		stroke: #06263f;
		stroke-width: 3;
	}
</style>
