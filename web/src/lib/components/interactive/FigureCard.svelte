<!-- A piece that uses a figure shows its still, one line and a link; never the figure (ADR-027). -->
<script lang="ts">
	import CreditLine from '#lib/components/feature/CreditLine.svelte';
	import { imageAttrs } from '#lib/pictures.ts';
	import { interactive as words } from '#lib/strings/index.ts';
	import type { FigureCard } from './types.ts';

	// Under a page's own name, with no heading between, the title is level 2 and looks the same.
	let { card, level }: { card: FigureCard; level?: number } = $props();
</script>

<div class="figcard">
	<div class="still">
		{#if card.still.src}
			<img
				{...imageAttrs(card.still.src, '220px')}
				src={card.still.src}
				alt={card.still.alt}
				loading="lazy"
			/>
		{/if}
	</div>
	<div class="words">
		<h3 aria-level={level}>{card.title}</h3>
		<p>{card.line}</p>
		<a href={card.href}>{words.open(card.title)} →</a>
		{#if card.still.credit}
			<CreditLine credit={card.still.credit} />
		{:else if card.still.own}
			<span class="stamp">{words.illustration}</span>
		{/if}
	</div>
</div>

<style>
	.figcard {
		display: grid;
		grid-template-columns: minmax(96px, 220px) minmax(0, 1fr);
		margin: 20px 0;
		border: 1px solid var(--rule);
		border-radius: var(--radius-img, 14px);
		overflow: hidden;
	}
	/* The water of the figures, so that a drawing on clear ground stands on something. */
	.still {
		display: grid;
		place-items: center;
		padding: 12px;
		background: linear-gradient(#e9f0ee, #bcd2de);
		aspect-ratio: 4 / 3;
	}
	img {
		width: 100%;
		max-height: 100%;
		object-fit: contain;
	}
	.words {
		padding: 14px 16px;
		align-self: center;
	}
	h3 {
		font-size: 1.15rem;
		margin: 0 0 4px;
	}
	p {
		margin: 0 0 6px;
		font-size: 0.95rem;
	}
	a {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		font-weight: 600;
	}
	.stamp {
		display: block;
	}
	@media (max-width: 559px) {
		.figcard {
			grid-template-columns: minmax(0, 1fr);
		}
		.still {
			aspect-ratio: 2 / 1;
		}
	}
</style>
