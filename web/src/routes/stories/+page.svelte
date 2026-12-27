<script lang="ts">
	import FeatureCard from '#lib/components/feature/FeatureCard.svelte';
	import PageHead from '#lib/components/shell/PageHead.svelte';
	import ShotCredit from '#lib/components/stories/ShotCredit.svelte';
	import StoryRow from '#lib/components/stories/StoryRow.svelte';
	import { imageAttrs, position } from '#lib/pictures.ts';
	import { stories as words } from '#lib/strings/index.ts';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	const lead = $derived(data.lead);
</script>

<PageHead title={words.title} description={words.line} />

<main class="atlas" data-reg="2">
	<header class="ai-head">
		<h1>{words.name}</h1>
		<p class="ai-sub">{words.line}</p>
	</header>

	{#if lead}
		<article class="lead" aria-labelledby="lead-h">
			{#if lead.picture}
				<figure>
					<img
						width="1600"
						height="900"
						{...imageAttrs(lead.picture.src, '(min-width: 1240px) 1160px, 100vw', true)}
						src={lead.picture.src}
						alt={lead.picture.alt}
						style:object-position={position(lead.picture.focal)}
					/>
					<figcaption><ShotCredit picture={lead.picture} /></figcaption>
				</figure>
			{/if}
			<p class="label">{lead.collection}</p>
			<h2 id="lead-h">
				<a href={lead.href}>
					<span class="q">{lead.question}</span>
					<span class="t">{lead.title}</span>
				</a>
			</h2>
			<p class="dek">{lead.dek}</p>
			<p class="stamp">
				{words.minutes(lead.minutes)} · {words.chapters(lead.chapters)} · {words.sourceCount(
					lead.sources
				)}
			</p>
		</article>
	{/if}

	{#if data.more.length}
		<section class="si-coll" aria-labelledby="more-h">
			<h2 id="more-h">{words.more}</h2>
			{#each data.more as story (story.id)}
				<StoryRow {story} />
			{/each}
		</section>
	{/if}

	{#if data.features.length}
		<section class="si-coll" aria-labelledby="features-h">
			<h2 id="features-h">{words.features}</h2>
			<ul class="tiles" role="list">
				{#each data.features as card, i (i)}
					<li><FeatureCard {card} /></li>
				{/each}
			</ul>
			<p class="all"><a href="/atlas/articles">{words.allFeatures(data.total)}</a></p>
		</section>
	{/if}

	<section class="si-coll" aria-labelledby="coll-h">
		<h2 id="coll-h">{words.collections}</h2>
		<ul class="si-list si-colls">
			{#each data.collections as collection (collection.id)}
				<li>
					<span class="si-t">{collection.title}</span>
					<span class="si-m">{collection.line} · {words.storyCount(collection.count)}</span>
				</li>
			{/each}
		</ul>
	</section>
</main>

<style>
	.lead {
		position: relative;
		padding-bottom: 26px;
		border-bottom: 1px solid var(--rule);
	}
	.lead figure {
		margin: 0 0 18px;
	}
	.lead img {
		width: 100%;
		height: auto;
		aspect-ratio: 16 / 9;
		object-fit: cover;
		border-radius: var(--radius-img, 0);
	}
	.lead p {
		margin: 0 0 8px;
	}
	.lead h2 {
		margin: 0 0 12px;
	}
	.lead h2 a {
		display: block;
		color: var(--ink);
		text-decoration: none;
	}
	.lead h2 a::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	.q {
		display: block;
		max-width: 30ch;
		font-size: clamp(1.8rem, 4vw, 2.8rem);
	}
	.t {
		display: block;
		margin-top: 8px;
		font-family: var(--text-font);
		font-size: 1.05rem;
		letter-spacing: 0;
		color: var(--muted);
	}
	.lead h2 a:hover .q {
		color: var(--accent);
	}
	.lead .dek {
		max-width: 58ch;
		font-size: 1.1rem;
		color: var(--muted);
	}
	.lead .stamp {
		font-size: 0.75rem;
		color: var(--muted);
	}
	.tiles {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 32px 24px;
	}
	@media (min-width: 640px) {
		.tiles {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 960px) {
		.tiles {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
	.all a {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
	}
</style>
