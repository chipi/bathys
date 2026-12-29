<script lang="ts">
	import PageHead from '#lib/components/shell/PageHead.svelte';
	import Todo from '#lib/components/ui/Todo.svelte';
	import { science as words } from '#lib/strings/index.ts';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<PageHead title={`${words.index.title} · Bathys`} description={words.index.line} />

<main class="atlas sci" data-reg="2">
	<p class="crumb"><a href="/science">{words.name}</a> / {words.index.title}</p>
	<header class="ai-head">
		<h1>{words.index.title}</h1>
		<p class="ai-sub">{words.index.line}</p>
	</header>
	{#each data.sections as section, s (s)}
		<section class="all">
			<h2 class="sci-h"><a href={section.href}>{section.name}</a></h2>
			<ul role="list">
				{#each section.articles as article, i (i)}
					<li>
						{#if article.href}
							<a href={article.href}>{article.title}</a>
						{:else}
							<span class="unwritten">{article.title}</span>
							<Todo note="plannedArticle" />
						{/if}
						<span class="line">{article.line}</span>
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
	.all li a {
		display: inline-block;
		min-height: 28px;
		font-weight: 600;
	}
	@media (max-width: 959px) {
		.all li a,
		.all .sci-h a {
			position: relative;
		}
		/* A finger has 44px to hit, and the row is no taller for it. */
		.all li a::after,
		.all .sci-h a::after {
			content: '';
			position: absolute;
			inset: -8px 0;
		}
	}
	.line {
		display: block;
		color: var(--muted);
	}
	.unwritten {
		color: var(--muted);
	}
	a:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 3px;
	}
</style>
