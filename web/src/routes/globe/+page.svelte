<script lang="ts">
	import PageHead from '#lib/components/shell/PageHead.svelte';
	import { goto, preloadData } from '$app/navigation';
	import { page } from '$app/state';
	import Fallback from '#lib/components/globe/Fallback.svelte';
	import LayerPanel from '#lib/components/globe/LayerPanel.svelte';
	import Legend from '#lib/components/globe/Legend.svelte';
	import Readout from '#lib/components/globe/Readout.svelte';
	import Panel from '#lib/components/globe/Panel.svelte';
	import Points from '#lib/components/globe/Points.svelte';
	import Stage from '#lib/components/globe/Stage.svelte';
	import TimeBar from '#lib/components/globe/TimeBar.svelte';
	import { canvasOf, paint } from '#lib/dayfile/paint.ts';
	import type { Variable } from '#lib/dayfile/ramps.ts';
	import { createDayLayer, type DayLayer } from '#lib/globe/daylayer.ts';
	import { addressFor, createHeld, dateFrom, layerFrom, type Held } from '#lib/globe/days.ts';
	import type { GlobeHandle } from '#lib/globe/engine.ts';
	import { createPanel, focusPanel, panelFrom, type PanelState } from '#lib/globe/panel.ts';
	import type { Problem } from '#lib/globe/start.ts';
	import { shell } from '#lib/strings/index.ts';
	import { onMount, tick, type ComponentProps } from 'svelte';
	import type { PageData } from './$types';

	// The places, prerendered by +page.server.ts.
	let { data }: { data?: PageData } = $props();

	let handle = $state<GlobeHandle | null>(null);

	// Without base tiles the globe is a plain sphere, and the day's own land mask draws the coasts.
	const PLAIN_LAND = '#6b7280';
	let mapped = $state(false);
	let chosen = $state<Variable | null>(null);
	let layer = $state.raw<DayLayer>({ phase: 'off' });
	let spot = $state.raw<{ lat: number; lon: number } | null>(null);
	const days = createDayLayer((next) => (layer = next));

	// The day asked for; null is the newest held.
	let date = $state<string | null>(null);
	let held = $state.raw<Held>({ phase: 'off' });
	const list = createHeld((next) => (held = next));

	function show() {
		days.choose(chosen, date);
		if (chosen) list.load();
	}

	function address() {
		const url = addressFor(new URL(location.href), date, chosen, newest ?? null);
		if (url.href !== location.href) goto(url, { replace: true, shallow: true, state: page.state });
	}

	function choose(next: Variable | null) {
		chosen = next;
		if (!next) date = null;
		show();
		address();
	}

	function pick(next: string | null) {
		date = next;
		show();
		address();
	}

	let problem = $state<Problem | null>(null);
	const newest = $derived(held.phase === 'held' ? held.days.at(-1) : undefined);
	// Known as soon as a day is asked for, so that an old day is never marked current meanwhile.
	const past = $derived(date !== null && date !== newest);

	// The history's state is the browser's: a prerendered page has no panel.
	let mounted = $state(false);
	const panel = $derived(mounted ? (page.state as { panel?: PanelState }).panel : undefined);
	const panels = createPanel({
		preload: (href) => preloadData(href),
		go: (url, state, replace) =>
			goto(url, { replace, shallow: true, state: { ...page.state, panel: state } }),
		back: () => history.back(),
		leave: (href) => location.assign(href),
		here: () => new URL(location.href)
	});

	let had = false;
	$effect(() => {
		const open = !!panel;
		document.body.classList.toggle('cat-open', open);
		if (open === had) return;
		had = open;
		// After the globe is no longer inert, and the card shows again.
		tick().then(() => requestAnimationFrame(() => focusPanel(document, open)));
	});
	$effect(() => () => document.body.classList.remove('cat-open'));

	// A link to a day draws it: the temperature, unless the link names the other layer. A link to a
	// panel opens it.
	onMount(() => {
		mounted = true;
		const linked = panelFrom(location.search);
		if (linked) panels.open(linked, { linked: true });
		date = dateFrom(location.search);
		if (!date) return;
		chosen = layerFrom(location.search) ?? 'sst';
		show();
	});

	$effect(() => {
		const land = mapped ? undefined : PLAIN_LAND;
		handle?.setDayImage(
			layer.phase === 'shown' ? canvasOf(paint(layer.day, layer.variable, { land })) : null
		);
	});

	$effect(() => () => {
		days.choose(null);
		list.stop();
	});
</script>

<PageHead title={`${shell.nav.globe} · Bathys`} />

<main class="globe-app" inert={!!panel}>
	<h1 class="vh">{shell.nav.globe}</h1>
	<Stage bind:handle bind:mapped bind:problem ontap={(x, y) => (spot = handle?.pick(x, y) ?? null)}>
		{#snippet layers()}<LayerPanel {chosen} onchoose={choose} />{/snippet}
		{#snippet legend()}
			<!-- The tapped value first: it is what the reader asked for, and must not be scrolled to. -->
			<Readout {layer} at={spot} {past} />
			<Legend {layer} {past} onretry={() => choose(chosen)} />
		{/snippet}
		{#snippet time()}
			<TimeBar
				held={chosen ? held : { phase: 'off' }}
				{date}
				onpick={pick}
				onretry={() => list.load()}
			/>
		{/snippet}
		{#snippet children(face)}
			{#if !problem}
				<Points
					points={data?.points}
					{handle}
					{face}
					covered={!!panel}
					onpanel={(id) => panels.open(id)}
				/>
			{/if}
		{/snippet}
		{#snippet fallback(retry)}
			<Fallback
				problem={problem!}
				points={data?.points}
				{layer}
				onretry={retry}
				ontap={(at) => (spot = at)}
			/>
		{/snippet}
	</Stage>
</main>

{#if panel}
	<Panel
		data={panel.data as unknown as ComponentProps<typeof Panel>['data']}
		onclose={() => panels.close(panel)}
	/>
{/if}

<style>
	.globe-app {
		display: flex;
		flex-direction: column;
		--legend-w: clamp(12rem, 20vw, 17rem);
		/* On a narrow screen: the room for the line of names at the foot. */
		--foot: 34px;
	}

	/* The whole screen between the top bar and the phone's bar. */
	@media (max-width: 899px) {
		.globe-app {
			min-height: calc(100dvh - 65px - 64px);
		}
	}
</style>
