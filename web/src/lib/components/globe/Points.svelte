<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { passDrag } from '#lib/globe/drag.ts';
	import type { GlobeHandle } from '#lib/globe/engine.ts';
	import {
		KIND_COLOURS,
		fitNames,
		heroFrom,
		nearestView,
		onDisc,
		placeCard,
		pressed,
		type Corner,
		type PlacePoint
	} from '#lib/globe/labels.ts';
	import type { ViewId } from '#lib/globe/views.ts';
	import { globe } from '#lib/strings/index.ts';
	import { onMount, untrack } from 'svelte';
	import Card from './Card.svelte';

	let {
		points = [],
		handle = null,
		face,
		width = 0,
		open = null,
		onpanel,
		covered = false
	}: {
		points?: PlacePoint[];
		handle?: GlobeHandle | null;
		face?: (view: ViewId) => void;
		width?: number;
		open?: string | null;
		onpanel?: (id: string) => void;
		// The panel lies over the Globe: the card waits under it, and no press or key is ours.
		covered?: boolean;
	} = $props();

	let measured = $state(untrack(() => width));
	let chosen = $state<string | null>(untrack(() => open));
	let moved = $state(0);
	let screen = $state(1280);
	let layer = $state<HTMLDivElement>();
	let widths = $state.raw(new Map<string, number>());
	let corner = $state.raw<Corner | null>(null);
	let cardWidth = $state(0);
	let cardHeight = $state(0);
	let linked: PlacePoint | undefined;

	// Where each point stands on the disc; absent behind the horizon or outside the disc.
	const spots = $derived.by(() => {
		void moved;
		const held = handle && measured ? points : [];
		return new Map(
			held.flatMap(({ id, lon, lat }) => {
				const at = handle!.project(lon, lat);
				return at && onDisc(at, measured) ? [[id, at] as const] : [];
			})
		);
	});

	const placed = $derived(points.map((place) => ({ ...place, at: spots.get(place.id) })));

	const dots = $derived(
		points.flatMap((p) => {
			const at = spots.get(p.id);
			return at ? { id: p.id, ...at, width: widths.get(p.id) ?? p.name.length * 7 } : [];
		})
	);

	// On a phone only the chosen point is named (UXS-004).
	const names = $derived(fitNames(dots, { size: measured, chosen, onlyChosen: screen < 700 }));

	const current = $derived(points.find((p) => p.id === chosen));

	// The camera reports a change only in steps; while it moves, the points are followed each frame.
	$effect(() => {
		if (!handle) return;
		const globeHandle = handle;
		void measured;
		let frame = 0;
		let still = 0;
		let last = '';
		const where = () =>
			points
				.map((p) => {
					const at = globeHandle.project(p.lon, p.lat);
					return at ? `${Math.round(at.x)},${Math.round(at.y)}` : '';
				})
				.join(';');
		const step = () => {
			const now = where();
			still = now === last ? still + 1 : 0;
			if (now !== last) moved += 1;
			last = now;
			frame = still < 30 ? requestAnimationFrame(step) : 0;
		};
		const follow = () => {
			still = 0;
			if (!frame) frame = requestAnimationFrame(step);
		};
		const stop = globeHandle.onChange(follow);
		follow();
		return () => {
			stop();
			cancelAnimationFrame(frame);
		};
	});

	onMount(() => {
		const id = heroFrom(location.search, points);
		if (!id) return;
		chosen = id;
		linked = points.find((p) => p.id === id);
	});

	// A linked place may be on the far side: face it once the globe is there.
	$effect(() => {
		if (!handle || !linked) return;
		const { lon, lat } = linked;
		linked = undefined;
		untrack(() => face?.(nearestView(lon, lat)));
	});

	$effect(() => {
		const name = layer?.querySelector('.name');
		if (!name) return;
		const context = document.createElement('canvas').getContext('2d')!;
		const { fontWeight, fontSize, fontFamily } = getComputedStyle(name);
		context.font = `${fontWeight} ${fontSize} ${fontFamily}`;
		widths = new Map(points.map((p) => [p.id, context.measureText(p.name).width + 8]));
	});

	function address(id: string | null) {
		const url = new URL(location.href);
		if (id) url.searchParams.set('hero', id);
		else url.searchParams.delete('hero');
		goto(url, { replace: true, shallow: true, state: page.state });
	}

	function grab(e: PointerEvent) {
		const canvas = layer?.closest('.g-wrap')?.querySelector('canvas');
		if (canvas) passDrag(e, canvas);
	}

	const button = (id: string) => layer?.querySelector<HTMLElement>(`[data-id="${id}"]`);

	function press(e: MouseEvent, id: string) {
		let meant = id;
		// A press by pointer means the nearest dot: hit areas overlap in a cluster.
		if (e.detail && layer) {
			const box = layer.getBoundingClientRect();
			const at = { x: e.clientX - box.left, y: e.clientY - box.top };
			meant = pressed(dots, at, chosen) ?? id;
		}
		chosen = meant;
		address(meant);
	}

	function close(refocus = true) {
		const was = chosen;
		chosen = null;
		corner = null;
		address(null);
		if (!was || !refocus) return;
		const point = button(was);
		if (point && !point.hidden) point.focus();
		else layer?.closest<HTMLElement>('[tabindex]')?.focus();
	}

	function place() {
		const stage = layer?.closest('main');
		if (!current || !stage || !layer || !cardHeight) return;
		const main = stage.getBoundingClientRect();
		const toolbar = stage.querySelector('.globe-toolbar')?.getBoundingClientRect();
		const box = layer.getBoundingClientRect();
		const spot = spots.get(current.id);
		const header = Math.max(
			document.querySelector('header')?.getBoundingClientRect().bottom ?? 0,
			0
		);
		const under = toolbar?.bottom ?? main.top;
		const time = stage.querySelector('.globe-time')?.getBoundingClientRect();
		// From 700px the card keeps above the time bar, date and all.
		const floor = Math.min(time?.height ? time.top : main.bottom, innerHeight);
		// A sheet on a phone keeps below the toolbar, and reaches over it only to miss its point.
		const sheet = (top: number) => ({
			left: 0,
			top,
			width: screen,
			height: innerHeight - 64 - top
		});
		const whole = { left: main.left, top: under, width: main.width, height: floor - under };
		// Where the legend takes the start side, the end side is tried first (UXS-004).
		const legend = stage.querySelector('.globe-legend > *')?.getBoundingClientRect();
		const end = { ...whole, left: main.right - cardWidth - 32, width: cardWidth + 32 };
		const areas =
			screen < 700
				? [sheet(under), sheet(header)]
				: legend?.width && legend.right < main.left + main.width / 2
					? [end, whole]
					: whole;
		const next = placeCard(
			spot ? { x: box.left + spot.x, y: box.top + spot.y } : null,
			{ width: cardWidth, height: cardHeight },
			areas,
			corner
		);
		if (next.left !== corner?.left || next.top !== corner.top) corner = next;
	}

	$effect(() => {
		void [current, spots, screen, cardWidth, cardHeight];
		untrack(place);
	});

	// A press elsewhere closes the card; a drag of the globe is not a press.
	let down = { x: 0, y: 0 };

	function pointerdown(e: PointerEvent) {
		down = { x: e.clientX, y: e.clientY };
	}

	function click(e: MouseEvent) {
		if (covered || !chosen || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) return;
		const on = e.target as Element;
		if (!on.isConnected || on.closest('.globe-card, .point')) return;
		// A control that was pressed keeps the focus it took.
		const taken = on.closest('a, button, input, select, summary');
		close(!taken);
	}

	function keydown(e: KeyboardEvent) {
		if (!covered && chosen && e.key === 'Escape') {
			e.preventDefault();
			close();
		}
	}
</script>

<svelte:window
	bind:innerWidth={screen}
	onkeydown={keydown}
	onpointerdowncapture={pointerdown}
	onclickcapture={click}
	onscroll={place}
	onresize={place}
/>

<div class="points" bind:this={layer} bind:clientWidth={measured}>
	{#each placed as p (p.id)}
		<button
			type="button"
			class={['point', names.get(p.id), chosen === p.id && 'chosen']}
			data-id={p.id}
			aria-label={globe.pointName(p.name, p.kindName)}
			aria-haspopup="dialog"
			aria-expanded={chosen === p.id}
			hidden={!p.at}
			style:left="{p.at?.x ?? 0}px"
			style:top="{p.at?.y ?? 0}px"
			style:--kind={KIND_COLOURS[p.kind]}
			onclick={(e) => press(e, p.id)}
			onpointerdown={grab}
		>
			<span class="name" aria-hidden="true">{p.name}</span>
		</button>
	{/each}
</div>

{#if current}
	{#key current.id}
		<Card
			point={current}
			at={handle && !covered ? corner : null}
			onopen={onpanel}
			bind:width={cardWidth}
			bind:height={cardHeight}
			onclose={() => close()}
		/>
	{/key}
{/if}

<style>
	.points {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}
	.point {
		position: absolute;
		width: 11px;
		height: 11px;
		padding: 0;
		transform: translate(-50%, -50%);
		background: var(--kind);
		border: 2px solid #050b14;
		border-radius: 50%;
		box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.55);
		cursor: pointer;
		pointer-events: auto;
		/* A finger dragged from a point turns the globe, and does not scroll the page. */
		touch-action: none;
	}
	.point[hidden] {
		display: none;
	}
	/* The hit area, wider than the dot. */
	.point::before {
		content: '';
		position: absolute;
		inset: -8px;
		border-radius: 50%;
	}
	.point:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 3px;
		border-radius: 50%;
		z-index: 3;
	}
	/* 44px for a finger, around a 7px dot inside its border; the dot is drawn no larger. */
	@media (pointer: coarse) {
		.point::before {
			inset: -19px;
		}
	}
	.point.chosen {
		width: 16px;
		height: 16px;
		z-index: 2;
	}
	.point:hover {
		z-index: 3;
	}
	.name {
		position: absolute;
		top: 50%;
		left: calc(100% + 4px);
		transform: translateY(-50%);
		padding: 0 4px;
		font: 600 0.72rem/1.35 var(--text-font);
		white-space: nowrap;
		color: var(--ink);
		background: rgba(5, 11, 20, 0.68);
		border-radius: 4px;
		visibility: hidden;
	}
	.point.left .name {
		left: auto;
		right: calc(100% + 4px);
	}
	.point.left .name,
	.point.right .name,
	.point:hover .name,
	.point:focus-visible .name {
		visibility: visible;
	}
	.point.chosen .name {
		color: #050b14;
		background: var(--kind);
	}
	@media (max-width: 899px) {
		.point::before {
			inset: -18px;
		}
	}
</style>
