<script lang="ts">
	import { atlas } from '#lib/strings/index.ts';
	import { byDecade } from './groups.ts';
	import type { CardData } from './types.ts';

	let { cards, open }: { cards: CardData[]; open?: string } = $props();
</script>

{#each byDecade(cards) as group (group.decade ?? 'none')}
	<section>
		<h2>{group.decade === undefined ? atlas.noYear : atlas.decade(group.decade)}</h2>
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
						{#if card.years}<span class="years">{card.years}</span>{/if}
						<b>{card.name}</b>
						<span class="chips">
							{#if card.type}<span class="cat-kind">{card.type}</span>{/if}
							{#if card.status}
								<span class="cat-status s-{card.status}">{atlas.status[card.status]}</span>
							{/if}
						</span>
						{#if card.lede}<span class="lede">{card.lede}</span>{/if}
					</a>
				</li>
			{/each}
		</ul>
	</section>
{/each}

<style>
	section {
		display: grid;
		grid-template-columns: 160px minmax(0, 1fr);
		gap: 0 24px;
	}
	h2 {
		margin: 0;
		padding: 16px 0 0;
		font: 1.5rem var(--mono-font);
		border-right: 2px solid var(--rule);
	}
	ul {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 12px;
		align-content: start;
		margin: 0;
		padding: 16px 0;
		list-style: none;
	}
	li {
		display: grid;
	}
	a {
		display: grid;
		gap: 6px;
		align-content: start;
		padding: 14px 16px;
		border: 1px solid var(--rule);
		border-radius: 14px;
		background: rgba(10, 24, 38, 0.85);
		color: var(--ink);
		text-decoration: none;
		overflow-wrap: anywhere;
	}
	a:hover b,
	a[aria-current] b {
		color: var(--accent);
	}
	.years {
		font: 0.8rem var(--mono-font);
		color: var(--muted);
	}
	b {
		font: 500 1.25rem/1.2 var(--display-font);
	}
	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
	}
	.lede {
		font-size: 0.9rem;
	}
	.s-running {
		color: #8fd17a;
	}
	.s-complete {
		color: #9db3bf;
	}
	@media (max-width: 959px) {
		ul {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	@media (max-width: 599px) {
		section {
			grid-template-columns: minmax(0, 1fr);
		}
		h2 {
			border-right: 0;
			border-bottom: 2px solid var(--rule);
			padding-bottom: 6px;
		}
	}
</style>
