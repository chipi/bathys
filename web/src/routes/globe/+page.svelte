<script lang="ts">
	import LayerPanel from '#lib/components/globe/LayerPanel.svelte';
	import Legend from '#lib/components/globe/Legend.svelte';
	import Readout from '#lib/components/globe/Readout.svelte';
	import Points from '#lib/components/globe/Points.svelte';
	import Stage from '#lib/components/globe/Stage.svelte';
	import TimeBar from '#lib/components/globe/TimeBar.svelte';
	import { canvasOf, paint } from '#lib/dayfile/paint.ts';
	import type { Variable } from '#lib/dayfile/ramps.ts';
	import { createDayLayer, type DayLayer } from '#lib/globe/daylayer.ts';
	import type { GlobeHandle } from '#lib/globe/engine.ts';
	import { shell } from '#lib/strings/index.ts';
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

	function choose(next: Variable | null) {
		chosen = next;
		days.choose(next);
	}

	$effect(() => {
		const land = mapped ? undefined : PLAIN_LAND;
		handle?.setDayImage(
			layer.phase === 'shown' ? canvasOf(paint(layer.day, layer.variable, { land })) : null
		);
	});

	$effect(() => () => days.choose(null));
</script>

<svelte:head>
	<title>{shell.nav.globe} · Bathys</title>
</svelte:head>

<main class="globe-app">
	<h1 class="vh">{shell.nav.globe}</h1>
	<Stage bind:handle bind:mapped ontap={(x, y) => (spot = handle?.pick(x, y) ?? null)}>
		{#snippet layers()}<LayerPanel {chosen} onchoose={choose} />{/snippet}
		{#snippet legend()}
			<!-- The tapped value first: it is what the reader asked for, and must not be scrolled to. -->
			<Readout {layer} at={spot} />
			<Legend {layer} onretry={() => choose(chosen)} />
		{/snippet}
		{#snippet time()}<TimeBar />{/snippet}
		{#snippet children(face)}<Points points={data?.points} {handle} {face} />{/snippet}
	</Stage>
</main>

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
