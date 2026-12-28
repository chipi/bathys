<script lang="ts">
	import { imageAttrs, position } from '#lib/pictures.ts';
	import CreditLine from '#lib/components/feature/CreditLine.svelte';
	import { ownLabel } from '#lib/components/feature/label.ts';
	import Cite from '#lib/components/ui/Cite.svelte';
	import Todo from '#lib/components/ui/Todo.svelte';
	import { science as words } from '#lib/strings/index.ts';
	import Neighbours from './Neighbours.svelte';
	import Part from './Part.svelte';
	import SeeItNow from './SeeItNow.svelte';
	import type { Snippet } from 'svelte';
	import type { ArticleView } from './types.ts';

	let { article, contents }: { article: ArticleView; contents?: Snippet } = $props();
</script>

<p class="crumb">
	<a href="/science">{words.name}</a> / <a href={article.section.href}>{article.section.label}</a> /
	{article.title}
</p>
{@render contents?.()}
<article class="sa sa-full">
	<header class="ai-head">
		<p class="sci-kick mono">{words.kicker(article.section.label)}</p>
		<h1>{article.title}</h1>
		<p class="sa-line">{article.line}</p>
	</header>

	{#if article.hero}
		<figure class="sa-hero">
			<img
				{...imageAttrs(
					article.hero.src,
					'(min-width: 1320px) 980px, (min-width: 960px) 75vw, 100vw',
					true
				)}
				src={article.hero.src}
				alt={article.hero.alt}
				style:object-position={position(article.hero.focal)}
			/>
			<figcaption class="stamp">
				{article.hero.caption}
				{#if article.hero.credit}
					<CreditLine credit={article.hero.credit} />
				{:else if article.hero.own}
					{ownLabel(article.hero.caption ?? '', words.illustration)}
				{/if}
			</figcaption>
		</figure>
	{:else}
		<p><Todo note="articleOpening" /></p>
	{/if}

	<div class="sa-cols">
		<div class="sa-main">
			<aside class="sa-short" aria-label={words.short}>
				<h2>{words.short}</h2>
				<p>{article.short.join(' ')}</p>
			</aside>
			{#each article.parts as part, k (k)}
				<Part {part} />
			{/each}
		</div>
		<aside class="sa-side">
			{#if article.live}<SeeItNow live={article.live} />{/if}
			{#if article.atlas.length}
				<section>
					<h2>{words.inAtlas}</h2>
					<ul class="sa-links">
						{#each article.atlas as link (link.href)}
							<li><a href={link.href}>{link.label}</a></li>
						{/each}
					</ul>
				</section>
			{/if}
			{#if article.terms.length}
				<section>
					<h2>{words.words}</h2>
					<p class="sa-terms">
						{#each article.terms as term (term.href)}
							<a href={term.href}>{term.label}</a>
						{/each}
					</p>
				</section>
			{/if}
			{#if article.more.length}
				<section>
					<h2>{words.goOn}</h2>
					<ul class="sa-links">
						{#each article.more as other, k (k)}
							<li>
								{#if other.href}
									<a href={other.href}>{other.label}</a>
								{:else}
									<span class="unwritten">{other.label}</span>
									<Todo note="plannedArticle" />
								{/if}
							</li>
						{/each}
					</ul>
				</section>
			{/if}
		</aside>
	</div>

	<section class="sa-src">
		<h2>{words.sources}</h2>
		<ol>
			{#each article.sources as source, i (i)}
				<li>
					<a href={source.url} target="_blank" rel="noopener noreferrer external"
						>{source.label} ↗</a
					>
				</li>
			{/each}
		</ol>
		<p class="stamp">{article.reviewed ? words.reviewed(article.reviewed) : words.unreviewed}</p>
		{#if !article.reviewed}<Todo note="review" />{/if}
	</section>
	<Cite title={article.title} path={article.address} date={article.reviewed} />
</article>
<Neighbours
	label={words.moreIn(article.section.label)}
	previous={article.previous}
	next={article.next}
/>
<p class="sci-all"><a href="/science/articles">{words.index.link}</a></p>

<style>
	.sci-all {
		margin-block: 20px;
	}
	.sci-all a {
		display: inline-block;
		min-height: 44px;
		line-height: 44px;
		font-weight: 600;
	}
	a:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 3px;
	}

	.unwritten {
		color: var(--muted);
		font-size: 0.95rem;
	}

	@media (max-width: 699px) {
		.sa-terms a {
			display: inline-flex;
			align-items: center;
			min-height: 44px;
		}

		.sa-links a {
			display: inline-block;
			padding-block: 11px;
		}
	}
</style>
