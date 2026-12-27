<script lang="ts">
	import { science as words } from '#lib/strings/index.ts';
	import BelowDiagram from './BelowDiagram.svelte';
	import Explainer from './Explainer.svelte';
	import type { PartView } from './types.ts';
	import WeeksDiagram from './WeeksDiagram.svelte';
	import YearDiagram from './YearDiagram.svelte';

	let { part }: { part: PartView } = $props();
</script>

{#snippet quotation([text, who]: [string, string])}
	<blockquote class="sa-quote">
		<p>{text}</p>
		<footer class="stamp">{who}</footer>
	</blockquote>
{/snippet}

<section class="sa-part">
	<h2>{part.h}</h2>
	{#each part.ps as paragraph, k (k)}
		<p>{paragraph}</p>
		{#if part.quote && k === part.quoteAfter}{@render quotation(part.quote)}{/if}
	{/each}
	{#if part.list}
		<ul>
			{#each part.list as item, k (k)}
				<li>{item}</li>
			{/each}
		</ul>
	{/if}
	{#if part.table}
		<!-- svelte-ignore a11y_no_noninteractive_tabindex (the keyboard has to reach a box that scrolls) -->
		<div class="table-scroll" role="region" aria-label="{words.cases}: {part.h}" tabindex="0">
			<table class="data sa-cases">
				{#if part.table.head.length}
					<thead>
						<tr>
							{#each part.table.head as name, k (k)}
								<th>{name}</th>
							{/each}
						</tr>
					</thead>
				{/if}
				<tbody>
					{#each part.table.rows as cells, r (r)}
						<tr>
							{#each cells as cell, k (k)}
								{#if k === 0}<th scope="row">{cell}</th>{:else}<td>{cell}</td>{/if}
							{/each}
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		{#if part.table.note}<p class="stamp">{part.table.note}</p>{/if}
	{/if}
	{#if part.quote && part.quoteAfter === null}{@render quotation(part.quote)}{/if}
	{#if part.figure?.type === 'year'}
		<YearDiagram alt={part.figure.alt} caption={part.figure.caption} />
	{:else if part.figure?.type === 'below'}
		<BelowDiagram alt={part.figure.alt} caption={part.figure.caption} />
	{:else if part.figure?.type === 'weeks'}
		<WeeksDiagram alt={part.figure.alt} caption={part.figure.caption} />
	{:else if part.figure?.type === 'explainer'}
		<Explainer figure={part.figure} />
	{/if}
</section>
