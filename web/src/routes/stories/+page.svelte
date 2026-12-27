<script lang="ts">
	import PageHead from '#lib/components/shell/PageHead.svelte';
	import { imageAttrs } from '#lib/pictures.ts';
	import { stories as words } from '#lib/strings/index.ts';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	type Card = PageData['more'][number];

	const meta = (card: Card) =>
		`${card.collection} · ${words.chapters(card.chapters)} · ${words.sourceCount(card.sources)}`;
</script>

<PageHead title={words.title} description={words.line} />

{#snippet shot(card: Card, priority = false)}
	{#if card.picture?.src}
		<img
			class="shot"
			width="900"
			height="599"
			{...imageAttrs(card.picture.src, '(min-width: 720px) 220px, 300px', priority)}
			src={card.picture.src}
			alt={card.picture.alt}
		/>
	{/if}
{/snippet}

<main class="atlas" data-reg="2">
	<header class="ai-head">
		<h1>{words.name}</h1>
		<p class="ai-sub">{words.line}</p>
	</header>

	{#if data.lead}
		<section class="si-lead" aria-labelledby="lead-h">
			<a class="si-lead-a" href={data.lead.href}>
				<span class="si-depth" aria-hidden="true"></span>
				<span class="si-body">
					<span class="label">{meta(data.lead)}</span>
					<h2 id="lead-h">{data.lead.title}</h2>
					<span class="si-q">{data.lead.question}</span>
					<span class="si-dek">{data.lead.dek}</span>
					{@render shot(data.lead, true)}
					<span class="stamp">{words.shortDate(data.lead.published)}</span>
				</span>
			</a>
		</section>
	{/if}

	{#if data.more.length}
		<section class="si-coll" aria-labelledby="more-h">
			<h2 id="more-h">{words.more}</h2>
			<ul class="si-list">
				{#each data.more as card (card.id)}
					<li>
						<a href={card.href}>
							<span class="si-depth" aria-hidden="true"></span>
							<span class="si-t">{card.title}</span>
							<span class="si-m">{card.question}</span>
							<span class="si-sum">{card.dek}</span>
							<span class="stamp">{meta(card)}</span>
							{@render shot(card)}
						</a>
					</li>
				{/each}
			</ul>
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
	.si-body {
		display: block;
	}
	.si-q {
		display: block;
		max-width: 58ch;
		margin-bottom: 8px;
		font-size: 1.1rem;
	}
	.si-sum {
		color: var(--muted);
		font-size: 0.95rem;
		max-width: 68ch;
		margin: 6px 0;
	}
	.shot {
		display: block;
		width: 100%;
		max-width: 300px;
		height: auto;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border-radius: var(--radius-img, 0);
		margin: 14px 0 10px;
	}
	.si-list a {
		grid-template-rows: none;
		align-content: start;
	}
	.si-list a > * {
		grid-column: 2;
	}
	.si-list a > .si-depth {
		grid-column: 1;
		grid-row: 1 / span 5;
	}
	@media (min-width: 720px) {
		.si-list a {
			grid-template-columns: 70px 1fr 220px;
		}
		.si-list .shot {
			grid-column: 3;
			grid-row: 1 / span 4;
			margin: 0;
		}
	}
</style>
