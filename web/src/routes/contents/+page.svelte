<script lang="ts">
	import PageHead from '#lib/components/shell/PageHead.svelte';
	import Todo from '#lib/components/ui/Todo.svelte';
	import { contents as words } from '#lib/strings/index.ts';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<PageHead title={`${words.title} · Bathys`} description={words.line} />

{#snippet links(items: { title: string; href: string }[])}
	<ul role="list">
		{#each items as item, i (i)}
			<li><a href={item.href}>{item.title}</a></li>
		{/each}
	</ul>
{/snippet}

<main class="atlas" data-reg="2">
	<header class="ai-head">
		<h1>{words.title}</h1>
		<p class="ai-sub">{words.line}</p>
	</header>

	<section class="all">
		<h2><a href="/science">{words.science}</a></h2>
		<p>
			<a href="/science/articles">{words.articles}</a> ·
			<a href="/science#gl-h">{words.glossary}</a>
		</p>
		{#each data.science as section, s (s)}
			<h3><a href={section.href}>{section.name}</a></h3>
			<ul role="list">
				{#each section.articles as article, i (i)}
					<li>
						{#if article.href}
							<a href={article.href}>{article.title}</a>
						{:else}
							<span class="unwritten">{article.title}</span>
							<Todo note="plannedArticle" />
						{/if}
					</li>
				{/each}
			</ul>
		{/each}
	</section>

	<section class="all">
		<h2><a href="/stories">{words.stories}</a></h2>
		{@render links(data.stories)}
	</section>

	<section class="all">
		<h2><a href="/atlas/articles">{words.features}</a></h2>
		{@render links(data.features)}
	</section>

	<section class="all">
		<h2><a href="/atlas">{words.atlas}</a></h2>
		{#each data.atlas as kind, k (k)}
			<h3><a href={kind.href}>{kind.name}</a></h3>
			{@render links(kind.entries)}
		{/each}
	</section>

	<section class="all">
		<h2>{words.reference}</h2>
		{@render links(data.reference)}
	</section>
</main>

<style>
	.all ul {
		list-style: none;
		padding: 0;
		max-width: 68ch;
	}
	.all li {
		padding-block: 4px;
		border-top: 1px solid var(--rule);
	}
	.all li > a {
		display: inline-block;
		min-height: 28px;
	}
	.unwritten {
		color: var(--muted);
	}
	a:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 3px;
	}
</style>
