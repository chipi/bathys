<script lang="ts">
	import PageHead from '#lib/components/shell/PageHead.svelte';
	import { atlas } from '#lib/strings/index.ts';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	const words = atlas.articles;
</script>

<PageHead title={`${words.title} · Bathys`} description={words.line} />

<main class="atlas" data-reg="1">
	<p class="crumb"><a href="/atlas">{atlas.name}</a> / {words.title}</p>
	<header class="ai-head">
		<h1>{words.title}</h1>
		<p class="ai-sub">{words.line}</p>
	</header>
	{#each data.groups as group, g (g)}
		<section class="all">
			<h2>{group.name}</h2>
			<ul role="list">
				{#each group.articles as article, i (i)}
					<li>
						<a href={article.href}>{article.title}</a>
						<span class="line">{article.line}</span>
						<span class="subject"
							>{words.subject} <a href={article.subject.href}>{article.subject.name}</a></span
						>
					</li>
				{/each}
			</ul>
		</section>
	{/each}
</main>

<style>
	.all ul {
		list-style: none;
		padding: 0;
		max-width: 68ch;
	}
	.all li {
		padding-block: 8px;
		border-top: 1px solid var(--rule);
	}
	.all li > a {
		display: inline-block;
		min-height: 28px;
		font-weight: 600;
	}
	.line,
	.subject {
		display: block;
		color: var(--muted);
	}
	a:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 3px;
	}
</style>
