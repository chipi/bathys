<script lang="ts">
	import { modelSourcesAddress, sourceAnchor } from '#lib/address.ts';
	import type { Cited, PartView } from '#lib/model/types.ts';
	import { CONFIDENCE_COLOURS } from '#lib/model/confidence.ts';
	import { model as words } from '#lib/strings/model.ts';

	interface Props {
		modelId: string;
		part: PartView;
		onclose: () => void;
	}

	let { modelId, part, onclose }: Props = $props();

	const card = words.card;
	// Only a part judged from photographs is our reading of photographs.
	const seen = $derived(part.confidence === 'seen');
	const rows = $derived(
		[
			[card.size, part.size],
			part.count > 1 && [card.count, String(part.count)],
			[card.material, part.material ?? card.noMaterial],
			part.partOf && [card.partOf, part.partOf],
			part.reason && [card.notDrawn, part.reason]
		].filter((row): row is string[] => !!row)
	);
</script>

<!-- A source opens in a tab of its own: the model keeps its camera and the chosen part,
     which a move to another page in this one would lose. -->
{#snippet cited(sources: Cited[])}
	{#each sources as source, index (source.id)}
		{index ? '; ' : ''}<a
			href={`${modelSourcesAddress(modelId)}#${sourceAnchor(source.id)}`}
			target="_blank"
			rel="noopener"
			aria-label={card.sourceLink(source.text)}>{source.text}</a
		>
	{/each}
{/snippet}

<aside class="mv-card" aria-label={card.label}>
	<button type="button" class="mv-close" aria-label={card.close} onclick={onclose}>×</button>
	<h2>{part.name}</h2>
	<p>{part.does}</p>
	{#if part.reading}<p class="mv-basis">
			{part.building ? card.readingBuilding : seen ? card.reading : card.readingSources}
		</p>{/if}
	{#if part.mount}<p class="mv-basis">{card.mount}</p>{/if}
	<dl>
		<dt>{card.confidence}</dt>
		<dd>
			<span class="mv-dot" style:background={CONFIDENCE_COLOURS[part.confidence]}></span>
			{part.how ?? words.confidence[part.confidence]}
		</dd>
		{#each rows as [label, value] (label)}
			<dt>{label}</dt>
			<dd>{value}</dd>
		{/each}
	</dl>
	<details>
		<summary>{card.accuracyHeading}</summary>
		{#if part.doesSources}
			<p>{card.does} {@render cited(part.doesSources)}</p>
		{:else}
			<p>
				{part.building
					? card.doesReadingBuilding
					: seen
						? card.doesReading
						: card.doesReadingSources}
			</p>
		{/if}
		{#if part.sizeSources}
			<p>{card.sizeAndPlace} {@render cited(part.sizeSources)}</p>
		{:else}
			<p>{card.noSizeSource}</p>
		{/if}
		{#if part.materialSources}
			<p>{card.materialFrom} {@render cited(part.materialSources)}</p>
		{/if}
		<p>{card.accuracy(part.accuracy)}</p>
		{#if part.note}<p>{part.note}</p>{/if}
		{#if part.invented}<p>{card.invented(part.invented)}</p>{/if}
	</details>
</aside>

<style>
	.mv-card {
		position: relative;
		overflow-y: auto;
		background: var(--drawer-bg);
		border: 1px solid var(--rule);
		border-radius: var(--radius-img);
		padding: 16px 18px;
		font-size: 0.9rem;
	}
	h2 {
		font-size: 1.35rem;
		margin-block: 0 8px;
		padding-inline-end: 44px;
	}
	.mv-close {
		position: absolute;
		inset-block-start: 6px;
		inset-inline-end: 6px;
		inline-size: 44px;
		block-size: 44px;
		border: 1px solid var(--rule);
		border-radius: var(--radius-ctl);
		background: transparent;
		color: var(--ink);
		font-size: 1.3rem;
		cursor: pointer;
	}
	p {
		margin: 0 0 8px;
	}
	.mv-basis {
		color: var(--muted);
	}
	dl {
		display: grid;
		grid-template-columns: 6.5rem minmax(0, 1fr);
		margin: 8px 0;
		border-block-start: 1px solid var(--rule);
	}
	dt,
	dd {
		margin: 0;
		padding-block: 6px;
		border-block-end: 1px solid var(--rule);
	}
	dt {
		color: var(--muted);
	}
	.mv-dot {
		display: inline-block;
		inline-size: 8px;
		block-size: 8px;
		margin-inline-end: 6px;
		border-radius: 50%;
	}
	/* The ring stands on the link's own box, clear of the words beside it. */
	details a:focus-visible {
		outline-offset: 0;
	}
	details {
		color: var(--muted);
		font-size: 0.82rem;
		overflow-wrap: anywhere;
	}
	summary {
		cursor: pointer;
		color: var(--ink);
		margin-block-end: 6px;
	}
</style>
