<script lang="ts">
	import SizeChart from '#lib/components/model/SizeChart.svelte';
	import ViewLinks from '#lib/components/model/ViewLinks.svelte';
	import PageHead from '#lib/components/shell/PageHead.svelte';
	import { modelSourcesAddress, sourceAnchor } from '#lib/address.ts';
	import type { Cited } from '#lib/model/types.ts';
	import { model as words } from '#lib/strings/model.ts';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<PageHead
	title={words.sizeView.pageTitle(data.fullName)}
	description={data.line}
	type="article"
	image={data.share}
/>

{#snippet cited(sources: Cited[])}
	{#each sources as source, index (source.id)}
		{index ? '; ' : ''}<a href={`${modelSourcesAddress(data.id)}#${sourceAnchor(source.id)}`}
			>{source.text}</a
		>
	{/each}
{/snippet}

<main class="mv-size">
	<header>
		<p class="stamp mv-back">
			<a href={data.model}>← {data.views[0]?.label ?? words.views.craft}</a>
		</p>
		<h1>{data.title}</h1>
		<ViewLinks links={data.views} />
		<p class="mv-note">{data.fullName}. {data.line} {data.note}</p>
	</header>

	<SizeChart chart={data.chart} name={data.fullName} />

	<div class="mv-under">
		{#if data.inset.svg}
			<img
				src="data:image/svg+xml,{encodeURIComponent(
					`<svg xmlns='http://www.w3.org/2000/svg' viewBox='${data.inset.view_box}'>${data.inset.svg}</svg>`
				)}"
				alt={data.inset.aria}
			/>
		{/if}
		<div>
			{#each data.inset.text as one (one.text)}
				<p>{one.text}</p>
			{/each}
			<!-- Where each size comes from stays folded: it is there to be checked, not to be read. -->
			<details>
				<summary>{words.sizeView.sources}</summary>
				<ul>
					{#each data.things as one (one.label)}
						<li>
							{one.label}:
							{#if one.sources}{@render cited(one.sources)}{:else}{one.convention}{/if}
						</li>
					{/each}
					{#each data.inset.text as one (one.text)}
						<li>{one.text} {@render cited(one.sources)}</li>
					{/each}
				</ul>
			</details>
		</div>
	</div>
</main>

<style>
	.mv-size {
		max-inline-size: 1200px;
		margin-inline: auto;
		padding: 16px var(--gutter) 48px;
	}
	h1 {
		font-size: clamp(2rem, 5vw, 3.2rem);
		margin-block: 0 8px;
	}
	p {
		margin: 0 0 8px;
		max-inline-size: 72ch;
	}
	.mv-back {
		font-size: 0.75rem;
		color: var(--muted);
	}
	.mv-note {
		color: var(--muted);
	}
	.mv-under {
		display: flex;
		flex-wrap: wrap;
		gap: 24px;
		align-items: flex-start;
		margin-block-start: 16px;
	}
	img {
		inline-size: min(100%, 22rem);
		block-size: auto;
	}
	.mv-under > div {
		flex: 1 1 18rem;
	}
	summary {
		min-block-size: 44px;
		align-content: center;
		cursor: pointer;
		color: var(--muted);
		font-size: 0.85rem;
	}
	li {
		font-size: 0.85rem;
		margin-block-end: 6px;
	}
</style>
