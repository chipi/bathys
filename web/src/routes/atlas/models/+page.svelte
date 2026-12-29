<script lang="ts">
	import LineUp from '#lib/components/model/LineUp.svelte';
	import PageHead from '#lib/components/shell/PageHead.svelte';
	import { atlas } from '#lib/strings/index.ts';
	import { model as words } from '#lib/strings/model.ts';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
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
	<LineUp craft={data.craft} />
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
	p {
		max-inline-size: 72ch;
		margin: 0;
		color: var(--muted);
	}
</style>
