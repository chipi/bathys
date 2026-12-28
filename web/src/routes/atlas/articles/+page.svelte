<script lang="ts">
	import FeatureCard from '#lib/components/feature/FeatureCard.svelte';
	import PageHead from '#lib/components/shell/PageHead.svelte';
	import { atlas, feature } from '#lib/strings/index.ts';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	const words = atlas.articles;
</script>

<PageHead title={`${words.title} · Bathys`} description={words.line} />

<main class="atlas" data-reg="1">
	<nav class="crumbs" aria-label={atlas.breadcrumb}>
		<a href="/atlas">{atlas.name}</a> / <span aria-current="page">{words.title}</span>
	</nav>
	<header class="ai-head">
		<h1>{words.title}</h1>
		<p class="ai-sub">{words.line}</p>
	</header>
	<nav class="jumps" aria-label={feature.partsNav}>
		<ul role="list">
			{#each data.groups as group, g (g)}
				<li><a href="#{group.id}">{group.name}</a></li>
			{/each}
		</ul>
	</nav>
	{#each data.groups as group, g (g)}
		<section class="part" id={group.id} aria-labelledby="{group.id}-h">
			<h2 id="{group.id}-h">{group.name}</h2>
			<ul role="list">
				{#each group.articles as card, i (i)}
					<li><FeatureCard {card} /></li>
				{/each}
			</ul>
		</section>
	{/each}
</main>

<style>
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.jumps ul {
		display: flex;
		flex-wrap: wrap;
		gap: 0 20px;
	}
	.jumps a {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
	}
	@media (max-width: 959px) {
		.crumbs a {
			display: inline-flex;
			align-items: center;
			min-height: 44px;
		}
	}
	.part {
		margin-top: 36px;
	}
	.part h2 {
		margin-bottom: 16px;
		font-size: 1.4rem;
	}
	.part ul {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 32px 24px;
	}
	@media (min-width: 640px) {
		.part ul {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 960px) {
		.part ul {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
</style>
