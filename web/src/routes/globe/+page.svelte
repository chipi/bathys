<script lang="ts">
	import LayerPanel from '#lib/components/globe/LayerPanel.svelte';
	import Points from '#lib/components/globe/Points.svelte';
	import Stage from '#lib/components/globe/Stage.svelte';
	import TimeBar from '#lib/components/globe/TimeBar.svelte';
	import type { GlobeHandle } from '#lib/globe/engine.ts';
	import { shell } from '#lib/strings/index.ts';

	let handle = $state<GlobeHandle | null>(null);
</script>

<svelte:head>
	<title>{shell.nav.globe} · Bathys</title>
</svelte:head>

<main class="globe-app">
	<h1 class="vh">{shell.nav.globe}</h1>
	<Stage bind:handle>
		{#snippet layers()}<LayerPanel />{/snippet}
		{#snippet time()}<TimeBar />{/snippet}
		<Points />
	</Stage>
</main>

<style>
	.globe-app {
		display: flex;
		flex-direction: column;
		/* The corner the credits keep, at most a third of the stage. */
		--credit-w: min(28vw, 20rem);
	}
</style>
