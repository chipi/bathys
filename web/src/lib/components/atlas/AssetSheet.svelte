<script lang="ts">
	import { atlas } from '#lib/strings/index.ts';
	import { bandPosition } from './depth.ts';
	import DrawnTag from './DrawnTag.svelte';
	import { byDepth, byKind } from './groups.ts';
	import Shot from './Shot.svelte';
	import type { CardData } from './types.ts';

	let { cards, open }: { cards: CardData[]; open?: string } = $props();

	// A card's first figure is its depth, which the sheet sets apart.
	const facts = (card: CardData) =>
		card.figures.slice(card.depth === undefined ? 0 : 1).slice(0, 2);
</script>

{#each byKind('asset', cards) as group (group.key)}
	<section>
		<h2>{group.name}</h2>
		<ul>
			{#each byDepth(group.cards) as card (card.id)}
				<li>
					<a
						href={card.href}
						data-id={card.id}
						aria-current={card.id === open ? 'true' : undefined}
						data-sveltekit-replacestate
						data-sveltekit-reset="false"
					>
						<Shot
							frame={card.frame}
							class="sheet-img"
							colour={card.colour}
							sizes="(max-width: 959px) 96px, 128px"
							silent
						/>
						<span class="name">
							<b>{card.name}</b>
							{#if card.years}<span class="mono">{card.years}</span>{/if}
							{#if card.status}
								<span class="cat-status s-{card.status}">{atlas.status[card.status]}</span>
							{/if}
							<DrawnTag frame={card.frame} />
						</span>
						{#if card.depth !== undefined}
							<span class="depth">
								<span class="figure">{atlas.metres(card.depth)}</span>
								{#if card.depthNote}<span class="note">{card.depthNote}</span>{/if}
							</span>
							<span class="scale" aria-hidden="true">
								<span class="track">
									<span class="sheet-bar" style:width="{bandPosition(card.depth)}%"></span>
								</span>
							</span>
						{/if}
						<span class={['facts', card.depth === undefined && 'wide']}>
							{#each facts(card) as [label, value], index (index)}
								<span><span class="label">{label}</span> {value}</span>
							{/each}
						</span>
					</a>
				</li>
			{/each}
		</ul>
	</section>
{/each}
<p class="stamp">{atlas.sheetStamp}</p>

<style>
	h2 {
		font-size: 1.4rem;
		margin: 24px 0 8px;
	}
	ul {
		margin: 0;
		padding: 0;
		list-style: none;
		border-bottom: 1px solid var(--rule);
	}
	a {
		display: grid;
		grid-template-columns: 128px minmax(0, 1.2fr) minmax(0, 1fr) minmax(0, 0.9fr) minmax(0, 1.4fr);
		gap: 16px;
		align-items: center;
		padding: 10px 0;
		border-top: 1px solid var(--rule);
		color: var(--ink);
		text-decoration: none;
		overflow-wrap: anywhere;
	}
	a:hover b,
	a[aria-current] b {
		color: var(--accent);
	}
	a :global(:is(.sheet-img, .cat-art)) {
		width: 100%;
		aspect-ratio: 16 / 10;
		object-fit: cover;
		border-radius: 8px;
	}
	.name,
	.depth,
	.facts {
		display: grid;
		gap: 4px;
		justify-items: start;
	}
	b {
		font: 500 1.15rem/1.2 var(--display-font);
	}
	.mono,
	.note {
		font: 0.8rem var(--mono-font);
		color: var(--muted);
	}
	.figure {
		font: 1.5rem var(--mono-font);
	}
	.track {
		display: block;
		height: 6px;
		border-radius: 3px;
		background: var(--rule);
	}
	.sheet-bar {
		display: block;
		height: 100%;
		min-width: 3px;
		border-radius: 3px;
		background: var(--accent);
	}
	.facts {
		font-size: 0.86rem;
	}
	/* With no depth figure the facts take its place, so that no column stands empty. */
	.facts.wide {
		grid-column: 3 / -1;
	}
	.label {
		font: 0.75rem var(--mono-font);
		color: var(--muted);
		text-transform: uppercase;
		letter-spacing: 0.06em;
	}
	.s-commissioning {
		color: #ffd166;
	}
	@media (max-width: 959px) {
		a {
			grid-template-columns: 96px minmax(0, 1fr);
			gap: 8px 12px;
		}
		.depth,
		.scale,
		.facts,
		.facts.wide {
			grid-column: 1 / -1;
		}
	}
</style>
