<script lang="ts">
	import ShotCredit from '#lib/components/stories/ShotCredit.svelte';
	import { imageAttrs, position } from '#lib/pictures.ts';
	import { atlas, feature } from '#lib/strings/index.ts';
	import type { Card } from './types.ts';

	let { card }: { card: Card } = $props();
</script>

{#snippet head()}
	<span class="kicker">{card.kicker}</span>
	<h3><a href={card.href}>{card.title}</a></h3>
{/snippet}

<article class={['card', !card.picture && 'bare']}>
	{#if card.picture}
		<figure>
			<img
				width="800"
				height="600"
				{...imageAttrs(
					card.picture.src,
					'(min-width: 960px) 390px, (min-width: 640px) 50vw, 100vw'
				)}
				src={card.picture.src}
				alt={card.picture.alt}
				style:object-position={position(card.picture.focal)}
			/>
			<figcaption><ShotCredit picture={card.picture} /></figcaption>
		</figure>
		{@render head()}
	{:else}
		<div class="block" data-reg="1">
			<span class="si-depth" aria-hidden="true"></span>
			<div>{@render head()}</div>
		</div>
	{/if}
	<p class="dek">{card.dek}</p>
	<p class="stamp">{feature.readingTime(card.minutes)}</p>
	{#if card.subject}
		<p class="subject">
			{atlas.articles.subject} <a href={card.subject.href}>{card.subject.name}</a>
		</p>
	{/if}
</article>

<style>
	.card {
		position: relative;
		min-width: 0;
	}
	figure {
		margin: 0 0 12px;
	}
	img {
		width: 100%;
		height: auto;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: var(--radius-img, 0);
	}
	.block {
		display: flex;
		gap: 16px;
		aspect-ratio: 4 / 3;
		padding: 18px;
		margin-bottom: 12px;
		border: 1px solid var(--rule);
		border-radius: var(--radius-img, 0);
	}
	.block > div {
		align-self: flex-end;
		min-width: 0;
	}
	.kicker {
		display: block;
		font-family: var(--mono-font);
		font-size: 0.7rem;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--muted);
	}
	h3 {
		margin: 4px 0 0;
		font-family: var(--name-font, var(--display-font));
		font-style: italic;
		font-size: 1.4rem;
		letter-spacing: 0;
	}
	.bare h3 {
		font-size: clamp(1.8rem, 3vw, 2.4rem);
	}
	h3 a {
		display: inline-block;
		min-height: 44px;
		color: var(--ink);
		text-decoration: none;
	}
	h3 a::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	h3 a:hover {
		color: var(--accent);
	}
	p {
		margin: 6px 0 0;
	}
	.dek,
	.subject {
		color: var(--muted);
		font-size: 0.95rem;
	}
	.stamp {
		font-size: 0.75rem;
		color: var(--muted);
	}
	.subject a {
		position: relative;
		z-index: 1;
		display: inline-flex;
		align-items: center;
		min-height: 28px;
	}
	@media (max-width: 959px) {
		.subject a {
			min-height: 44px;
		}
	}
</style>
