<!-- Every science section and its science articles, as nested lists that work without script. -->
<script lang="ts">
	import Todo from '#lib/components/ui/Todo.svelte';
	import { science as words } from '#lib/strings/index.ts';
	import type { TreeSection } from './types.ts';

	let { tree, here }: { tree: TreeSection[]; here: string } = $props();

	const page = (address: string) => (address === here ? 'page' : undefined);
	const holds = (section: TreeSection) =>
		section.href === here || section.articles.some((article) => article.href === here);
</script>

<nav class="sci-tree" aria-label={words.name}>
	<a class="root" href="/science" aria-current={page('/science')}>{words.name}</a>
	<ul role="list">
		{#each tree as section (section.href)}
			<li>
				<details open={holds(section)}>
					<summary class={{ here: holds(section) }}>
						<span>{section.name}</span>
						<span class="n mono">{section.articles.length}</span>
					</summary>
					<ul role="list">
						<li>
							<a href={section.href} aria-current={page(section.href)}>
								{section.opener ? words.tree.opener : words.tree.overview}
							</a>
						</li>
						{#each section.articles as article, k (k)}
							<li>
								{#if article.href}
									<a href={article.href} aria-current={page(article.href)}>{article.title}</a>
								{:else}
									<span class="unwritten">{article.title}</span>
									<Todo note="plannedArticle" />
								{/if}
							</li>
						{/each}
					</ul>
				</details>
			</li>
		{/each}
	</ul>
	<p class="foot">
		<a href="/science/articles">{words.index.link}</a>
		<a href="/science/glossary" aria-current={page('/science/glossary')}>{words.glossary}</a>
	</p>
</nav>

<style>
	.sci-tree {
		font-size: 0.9rem;
		line-height: 1.35;
	}
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	a,
	summary {
		min-height: 32px;
		color: var(--muted);
	}
	a {
		display: flex;
		align-items: center;
		padding: 4px 8px 4px 9px;
		border-left: 3px solid transparent;
		text-decoration: none;
	}
	a:hover,
	summary:hover {
		color: var(--accent);
	}
	a[aria-current='page'] {
		border-left-color: var(--accent);
		color: var(--ink);
		font-weight: 600;
	}
	.root {
		font-family: var(--display-font);
		font-size: 1.15rem;
	}
	details {
		border-top: 1px solid var(--rule);
	}
	/* A summary keeps the marker the browser draws, which says whether it is open. */
	summary {
		padding: 6px 0;
		cursor: pointer;
		color: var(--ink);
	}
	summary .n {
		float: right;
		color: var(--muted);
		font-size: 0.75rem;
	}
	summary.here {
		color: var(--accent);
	}
	details ul {
		padding: 0 0 8px;
	}
	.unwritten {
		display: block;
		padding: 4px 8px 0 12px;
		color: var(--muted);
	}
	li :global(.todo) {
		margin-left: 12px;
	}
	.foot {
		margin: 0;
		padding-top: 6px;
		border-top: 1px solid var(--rule);
	}
	.foot a {
		font-weight: 600;
	}
	a:focus-visible,
	summary:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: -2px;
	}

	@media (max-width: 959px) {
		a,
		summary {
			min-height: 44px;
		}
		summary {
			padding: 12px 0;
		}
	}
</style>
