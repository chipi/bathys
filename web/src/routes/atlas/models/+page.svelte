<script lang="ts">
	import LineUp from '#lib/components/model/LineUp.svelte';
	import { SILVER } from '#lib/model/silver.ts';
	import PageHead from '#lib/components/shell/PageHead.svelte';
	import { atlas } from '#lib/strings/index.ts';
	import { model as words } from '#lib/strings/model.ts';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	// A ship is many times a craft's length: at one scale with them, the craft would be specks.
	const craft = $derived(data.craft.filter((one) => !one.ship && !one.building));
	const buildings = $derived(data.craft.filter((one) => one.building));
	const ships = $derived(data.craft.filter((one) => one.ship));
	const silver = {
		drawing: SILVER,
		name: words.lineUp.silver,
		note: words.lineUp.silverNote,
		larger: words.lineUp.silverLarger,
		alt: `${words.lineUp.silver}. ${words.lineUp.silverNote}`
	};
</script>

<PageHead title={`${words.lineUp.title} · Bathys`} description={words.lineUp.line} />

<main class="lu-page">
	<nav class="crumbs" aria-label={atlas.breadcrumb}>
		<a href="/atlas">{atlas.name}</a> / <a href="/atlas/asset">{atlas.kinds.asset.name}</a> /
		<span aria-current="page">{words.lineUp.title}</span>
	</nav>
	<header>
		<h1>{words.lineUp.title}</h1>
		<p>{words.lineUp.line} {words.lineUp.note}</p>
	</header>
	<LineUp {craft} beside={buildings} />
	{#if buildings.length}
		<h2>{words.lineUp.buildings.title}</h2>
		<p>{words.lineUp.buildings.line}</p>
		<LineUp craft={buildings} beside={craft} label={words.lineUp.buildings.list} close />
	{/if}
	{#if ships.length}
		<h2>{words.lineUp.ships.title}</h2>
		<p>{words.lineUp.ships.line}</p>
		<LineUp craft={ships} label={words.lineUp.ships.list} figure={silver} />
		<p class="lu-after">{words.lineUp.silverSource}</p>
	{/if}
</main>

<style>
	.lu-page {
		max-inline-size: 1500px;
		margin-inline: auto;
		padding: 16px var(--gutter) 48px;
	}
	h1 {
		font-size: clamp(2rem, 5vw, 3.2rem);
		margin-block: 8px;
	}
	h2 {
		margin-block: 40px 8px;
	}
	.lu-after {
		margin-block-start: 16px;
		font-size: 0.75rem;
	}
	p {
		max-inline-size: 72ch;
		margin: 0;
		color: var(--muted);
	}
</style>
