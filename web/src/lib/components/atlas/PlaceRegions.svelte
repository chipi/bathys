<script lang="ts">
	import { atlas, globe } from '#lib/strings/index.ts';
	import DrawnTag from './DrawnTag.svelte';
	import { bySide } from './groups.ts';
	import { subkind } from './kinds.ts';
	import Shot from './Shot.svelte';
	import type { CardData } from './types.ts';

	let { cards, open }: { cards: CardData[]; open?: string } = $props();

	const groups = $derived(
		bySide(cards).map((group) => ({
			...group,
			name: group.side === 'none' ? atlas.noSinglePoint : globe.views[group.side]
		}))
	);
</script>

<nav class="jumps" aria-label={atlas.sidesLabel}>
	{#each groups as group (group.side)}
		<a href="#side-{group.side}">{group.name} <span>{group.cards.length}</span></a>
	{/each}
</nav>

{#each groups as group (group.side)}
	<section id="side-{group.side}">
		<h2>{group.name}</h2>
		<div class="cat-grid places">
			{#each group.cards as card (card.id)}
				<a
					class={['cat-card', card.id === open && 'is-sel']}
					href={card.href}
					data-id={card.id}
					style:--org={card.colour}
					data-sveltekit-replacestate
					data-sveltekit-reset="false"
				>
					<Shot
						frame={card.frame}
						class="cat-img"
						colour={card.colour}
						sizes="(max-width: 599px) 96px, 290px"
						silent
					/>
					<span class="words">
						<b>{card.name}</b>
						<span class="kind">{subkind('place', card.subkind).one}</span>
						{#if card.where}<span class="where">{card.where}</span>{/if}
						{#if card.depthText}<span class="depth">{card.depthText}</span>{/if}
						<DrawnTag frame={card.frame} />
					</span>
				</a>
			{/each}
		</div>
	</section>
{/each}

<style>
	a {
		text-decoration: none;
	}
	a:hover b {
		color: var(--accent);
	}
	.jumps {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 20px;
		margin-bottom: 8px;
	}
	.jumps a {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		min-height: 32px;
	}
	.jumps span {
		font: 0.8rem var(--mono-font);
		color: var(--muted);
	}
	section {
		scroll-margin-top: 80px;
	}
	h2 {
		font-size: 1.4rem;
		margin: 24px 0 12px;
	}
	.cat-grid.places {
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 12px;
	}
	.words {
		display: grid;
		align-content: start;
		gap: 3px;
		padding: 10px 12px 12px;
		min-width: 0;
		overflow-wrap: anywhere;
	}
	b {
		font: 500 1.05rem/1.2 var(--display-font);
	}
	.kind,
	.depth {
		font: 0.75rem var(--mono-font);
		color: var(--muted);
		text-transform: uppercase;
		letter-spacing: 0.06em;
	}
	.depth {
		text-transform: none;
	}
	.where {
		font-size: 0.86rem;
	}
	@media (max-width: 959px) {
		.cat-grid.places {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.jumps a {
			min-height: 44px;
		}
	}
	@media (max-width: 599px) {
		.cat-grid.places {
			grid-template-columns: minmax(0, 1fr);
		}
		.cat-grid.places > a {
			grid-template-columns: 96px minmax(0, 1fr);
			grid-template-rows: auto;
		}
		.cat-grid.places > a :global(:is(.cat-img, .cat-art)) {
			width: 96px;
			height: 100%;
			min-height: 88px;
			aspect-ratio: auto;
		}
		.cat-grid.places > a :global(img.cat-img) {
			position: relative;
		}
	}
</style>
