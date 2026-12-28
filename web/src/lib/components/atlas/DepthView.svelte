<script lang="ts">
	import { atlas } from '#lib/strings/index.ts';
	import { depthBands } from './depth.ts';
	import type { CardData } from './types.ts';

	let { cards }: { cards: CardData[] } = $props();

	const bands = $derived(depthBands(cards));
</script>

<figure class="cat-depth" aria-label={atlas.assetDepthFigure}>
	<ol class="dl-col" role="list">
		{#each bands as band (band.from)}
			<li class="dl-band">
				<span class="dl-tick">
					{atlas.depthRange(atlas.metres(band.from), atlas.metres(band.to))}
				</span>
				<ul role="list">
					{#each band.cards as card (card.id)}
						<li>
							<a
								class="dl-mark"
								href={card.href}
								data-id={card.id}
								style:--org={card.colour}
								title={card.depthNote}
								data-sveltekit-replacestate
								data-sveltekit-reset="false"
							>
								<i></i><span>{card.name}</span>
								<span class="dl-m">{atlas.metres(card.depth ?? 0)}</span>
							</a>
						</li>
					{/each}
				</ul>
			</li>
		{/each}
	</ol>
	<figcaption class="stamp">{atlas.assetDepthStamp}</figcaption>
</figure>

<style>
	a {
		text-decoration: none;
	}
	a:hover span {
		color: var(--accent);
	}
</style>
