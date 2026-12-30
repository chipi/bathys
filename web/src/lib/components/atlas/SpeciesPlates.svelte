<script lang="ts">
	import { HALF_PHONE } from '#lib/pictures.ts';
	import { byKind } from './groups.ts';
	import Shot from './Shot.svelte';
	import type { CardData } from './types.ts';

	let { cards, open }: { cards: CardData[]; open?: string } = $props();
</script>

{#each byKind('species', cards) as group (group.key)}
	<section>
		<h2>{group.name}</h2>
		<ul>
			{#each group.cards as card (card.id)}
				<li>
					<a
						href={card.href}
						data-id={card.id}
						aria-current={card.id === open ? 'true' : undefined}
						data-sveltekit-replacestate
						data-sveltekit-reset="false"
					>
						<span class={['frame', card.plate && 'plate']}>
							<Shot
								frame={card.plate ?? card.frame}
								class="sp-img"
								colour={card.colour}
								sizes="{HALF_PHONE}, 290px"
								silent
							/>
						</span>
						<b>{card.name}</b>
						{#if card.latin}<i>{card.latin}</i>{/if}
						{#if card.standing}
							<span
								class={['fact', card.standing[1].startsWith('Critically Endangered') && 'iucn']}
							>
								<span class="label">{card.standing[0]}</span>
								{card.standing[1]}
							</span>
						{/if}
						{#if card.length}
							<span class="fact">
								<span class="label">{card.length[0]}</span>
								{card.length[1]}
							</span>
						{/if}
					</a>
				</li>
			{/each}
		</ul>
	</section>
{/each}

<style>
	h2 {
		font-size: 1.4rem;
		margin: 24px 0 12px;
	}
	ul {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 24px 16px;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	a {
		display: grid;
		gap: 4px;
		align-content: start;
		color: var(--ink);
		text-decoration: none;
		overflow-wrap: anywhere;
	}
	a:hover b,
	a[aria-current] b {
		color: var(--accent);
	}
	.frame {
		display: block;
		border-radius: 10px;
		overflow: hidden;
		border: 1px solid var(--rule);
		margin-bottom: 4px;
	}
	.frame :global(:is(.sp-img, .cat-art)) {
		display: grid;
		width: 100%;
		aspect-ratio: 4 / 3;
		object-fit: cover;
	}
	/* A plate is dark ink on cream paper and is shown whole. */
	.plate {
		background: #f4efe4;
		padding: 8px;
	}
	.plate :global(.sp-img) {
		object-fit: contain;
	}
	b {
		font: 500 1.15rem/1.2 var(--display-font);
	}
	i {
		font-family: var(--name-font, var(--display-font));
		color: var(--muted);
	}
	.fact {
		font-size: 0.86rem;
	}
	.label {
		font: 0.75rem var(--mono-font);
		color: var(--muted);
		text-transform: uppercase;
		letter-spacing: 0.06em;
		margin-right: 4px;
	}
	@media (max-width: 959px) {
		ul {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
	@media (max-width: 599px) {
		ul {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: 20px 12px;
		}
	}
</style>
