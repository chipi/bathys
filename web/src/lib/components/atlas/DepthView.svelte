<script lang="ts">
	import { atlas } from '#lib/strings/index.ts';
	import type { CardData } from './types.ts';

	let { cards }: { cards: CardData[] } = $props();

	// Square root, so that the shallow end has room.
	const y = (depth: number) => Math.sqrt(depth / 11000) * 100;
	const ticks = [0, 200, 1000, 4000, 11000];
	const marks = $derived(cards.filter((card) => card.depth !== undefined));
</script>

<figure class="cat-depth" aria-label={atlas.assetDepthFigure}>
	<div class="dl-col">
		{#each ticks as tick (tick)}
			<span class="dl-tick" style:--y="{y(tick)}%">{atlas.metres(tick)}</span>
		{/each}
		{#each marks as card (card.id)}
			<a
				class="dl-mark"
				href={card.href}
				data-id={card.id}
				style:--y="{y(card.depth ?? 0)}%"
				style:--org={card.colour}
				title="{card.name}, {atlas.metres(card.depth ?? 0)} {card.depthNote ?? ''}"
				data-sveltekit-replacestate
				data-sveltekit-reset="false"
			>
				<i></i><span>{card.name}</span>
			</a>
		{/each}
	</div>
	<figcaption class="stamp">{atlas.assetDepthStamp}</figcaption>
</figure>

<style>
	a {
		text-decoration: none;
	}
</style>
