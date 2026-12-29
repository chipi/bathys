<script lang="ts">
	import { inkOn } from './ink.ts';
	import { atlas } from '#lib/strings/index.ts';
	import type { CardData } from './types.ts';

	interface Props {
		cards: CardData[];
		// The heading of the name column.
		one: string;
		depth?: boolean;
	}

	let { cards, one, depth = false }: Props = $props();
</script>

<div class="table-scroll cat-list">
	<table class="data">
		<thead>
			<tr>
				<th>{one}</th>
				<th>{atlas.columns.kind}</th>
				<th>{atlas.columns.runBy}</th>
				<th>{atlas.columns.years}</th>
				{#if depth}<th>{atlas.columns.depth}</th>{/if}
				<th>{atlas.columns.status}</th>
			</tr>
		</thead>
		<tbody>
			{#each cards as card (card.id)}
				<tr>
					<td>
						<a
							href={card.href}
							data-id={card.id}
							data-sveltekit-replacestate
							data-sveltekit-reset="false"
						>
							{card.name}
						</a>
					</td>
					<td>{card.type}</td>
					<td>
						{#if card.operator}
							<span
								class="cat-org"
								style:--org={card.operator.colour}
								style:--org-ink={inkOn(card.operator.colour)}>{card.operator.short}</span
							>
						{/if}
					</td>
					<td class="mono">{card.years}</td>
					{#if depth}
						<td class="mono depth">{card.depth === undefined ? '—' : atlas.metres(card.depth)}</td>
					{/if}
					<td>
						{#if card.status}
							<span class="cat-status s-{card.status}">{atlas.status[card.status]}</span>
						{/if}
					</td>
				</tr>
			{/each}
		</tbody>
	</table>
</div>

<style>
	.depth {
		white-space: nowrap;
	}
	.s-running {
		color: #8fd17a;
	}
	.s-complete {
		color: #9db3bf;
	}
</style>
