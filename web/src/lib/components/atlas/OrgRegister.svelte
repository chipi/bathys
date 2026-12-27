<script lang="ts">
	import { atlas } from '#lib/strings/index.ts';
	import { byKind } from './groups.ts';
	import type { CardData } from './types.ts';

	let { cards, open }: { cards: CardData[]; open?: string } = $props();
</script>

{#each byKind('organization', cards) as group (group.key)}
	<section>
		<h2>{group.name}</h2>
		<table class="data">
			<thead>
				<tr>
					<th scope="col">{atlas.kinds.organization.one}</th>
					<th scope="col">{atlas.register.short}</th>
					<th scope="col">{atlas.register.type}</th>
					<th scope="col">{atlas.columns.years}</th>
					<th scope="col">{atlas.register.facts}</th>
				</tr>
			</thead>
			<tbody>
				{#each group.cards as card (card.id)}
					<tr>
						<th scope="row">
							<a
								href={card.href}
								data-id={card.id}
								aria-current={card.id === open ? 'true' : undefined}
								style:--org={card.colour}
								data-sveltekit-replacestate
								data-sveltekit-reset="false"
							>
								<i aria-hidden="true"></i>{card.name}
							</a>
						</th>
						<td>{card.short}</td>
						<td>{card.type}</td>
						<td class="mono">{card.years}</td>
						<td>
							{#each card.figures as [label, value], index (index)}
								<span class="fact"><span class="label">{label}</span> {value}</span>
							{/each}
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</section>
{/each}

<style>
	h2 {
		font-size: 1.4rem;
		margin: 24px 0 8px;
	}
	table {
		width: 100%;
		table-layout: fixed;
		border-collapse: collapse;
		overflow-wrap: anywhere;
	}
	th:nth-child(1) {
		width: 28%;
	}
	th:nth-child(2) {
		width: 13%;
	}
	th:nth-child(3) {
		width: 19%;
	}
	th:nth-child(4) {
		width: 12%;
	}
	th,
	td {
		text-align: start;
		vertical-align: top;
		padding: 8px 12px 8px 0;
		border-bottom: 1px solid var(--rule);
	}
	/* The row's heading is the entry's name, not a column's label. */
	table.data tbody th {
		white-space: normal;
		text-transform: none;
		letter-spacing: normal;
		color: var(--ink);
		border-bottom: 1px solid var(--rule);
	}
	a {
		display: inline-flex;
		align-items: baseline;
		gap: 8px;
		color: var(--ink);
		font: 500 1rem var(--text-font);
		text-align: start;
		text-decoration: none;
	}
	a:hover,
	a[aria-current] {
		color: var(--accent);
	}
	i {
		flex: none;
		width: 10px;
		height: 10px;
		border-radius: 50%;
		background: var(--org);
	}
	.fact {
		display: block;
	}
	.label {
		font: 0.75rem var(--mono-font);
		color: var(--muted);
		text-transform: uppercase;
		letter-spacing: 0.06em;
	}
	@media (max-width: 959px) {
		table,
		tbody,
		tr,
		th,
		td {
			display: block;
		}
		table th:nth-child(n),
		table.data tbody th,
		table.data td {
			width: auto;
			border: 0;
			padding: 0;
		}
		thead {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
		}
		tr {
			padding: 4px 0 10px;
			border-bottom: 1px solid var(--rule);
		}
		td:empty {
			display: none;
		}
		a {
			min-height: 44px;
			align-items: center;
		}
	}
</style>
