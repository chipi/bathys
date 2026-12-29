<script lang="ts">
	import { inkOn } from './ink.ts';
	import { atlas } from '#lib/strings/index.ts';
	import DrawnTag from './DrawnTag.svelte';
	import Shot from './Shot.svelte';
	import type { CardData } from './types.ts';

	let { card, selected = false }: { card: CardData; selected?: boolean } = $props();
</script>

<a
	class={['cat-card', selected && 'is-sel']}
	href={card.href}
	data-id={card.id}
	style:--org={card.colour}
	style:--org-ink={inkOn(card.colour)}
	data-sveltekit-replacestate
	data-sveltekit-reset="false"
>
	<Shot
		frame={card.frame}
		class="cat-img"
		colour={card.colour}
		sizes="(max-width: 599px) 92vw, 380px"
	/>
	<span class="cat-body">
		<DrawnTag frame={card.frame} />
		<span class="cat-title"><b>{card.name}</b><em>{card.years}</em></span>
		<span class="cat-chips">
			{#if card.operator}<span class="cat-org">{card.operator.short}</span>{/if}
			{#if card.status}
				<span class="cat-status s-{card.status}">{atlas.status[card.status]}</span>
			{/if}
			{#if card.type}<span class="cat-kind">{card.type}</span>{/if}
		</span>
		<span class="cat-figs">
			{#each card.figures as [label, value], index (index)}<span><i>{label}</i>{value}</span>{/each}
		</span>
		<!-- The open entry's curio is in the panel over this card; drawn from an attribute, the page holds
		the sentence as text once and the card keeps its height. -->
		{#if selected}
			<span class="cat-curio drawn" data-curio={card.curio}></span>
		{:else}
			<span class="cat-curio">{card.curio}</span>
		{/if}
	</span>
</a>

<style>
	a {
		text-decoration: none;
	}
	a:hover {
		color: var(--ink);
	}
	.drawn::before {
		content: attr(data-curio);
	}
	.s-running {
		color: #8fd17a;
	}
	.s-complete {
		color: #9db3bf;
	}
</style>
