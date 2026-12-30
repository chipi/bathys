<script lang="ts">
	import BlueprintStage from '#lib/components/model/BlueprintStage.svelte';
	import ViewLinks from '#lib/components/model/ViewLinks.svelte';
	import PageHead from '#lib/components/shell/PageHead.svelte';
	import { modelSourcesAddress, sourceAnchor } from '#lib/address.ts';
	import { model as words } from '#lib/strings/model.ts';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<PageHead
	title={words.blueprintView.pageTitle(data.fullName)}
	description={data.line}
	type="article"
	image={data.share}
/>

<main class="mv-bp">
	<header>
		<p class="stamp mv-back">
			<a href={data.model}>← {data.views[0]?.label ?? words.views.craft}</a>
		</p>
		<h1>{data.title}</h1>
		<ViewLinks links={data.views} />
		<p class="mv-note">{data.fullName}. {data.line} {data.note}</p>
	</header>

	{#key data.id}
		<BlueprintStage
			modelId={data.id}
			name={data.name}
			still={data.still}
			parts={data.parts}
			dataHref={data.dataHref}
		/>
	{/key}

	<div class="mv-block">
		<p><strong>{data.block.name}</strong> {data.block.subtitle}</p>
		<p class="mv-fine">{data.block.note}</p>
		<!-- Every figure in words, for a reader who cannot see or run the drawing; and its sources. -->
		<details>
			<summary>{words.blueprintView.figures}</summary>
			<ul>
				{#each data.figures as one, index (index)}
					<li>{one.view}: {one.text} <sup>{one.ref}</sup></li>
				{/each}
			</ul>
		</details>
		<details>
			<summary>{words.blueprintView.sources}</summary>
			<ol>
				{#each data.feet as sources, index (index)}
					<li>
						{#each sources as source, place (source.id)}
							{place ? '; ' : ''}<a
								href={`${modelSourcesAddress(data.id)}#${sourceAnchor(source.id)}`}>{source.text}</a
							>
						{/each}
					</li>
				{/each}
			</ol>
		</details>
	</div>
</main>

<style>
	.mv-bp {
		max-inline-size: 1200px;
		margin-inline: auto;
		padding: 16px var(--gutter) 48px;
	}
	h1 {
		font-size: clamp(2rem, 5vw, 3.2rem);
		margin-block: 0 8px;
	}
	p {
		margin: 0 0 6px;
		max-inline-size: 80ch;
	}
	.mv-back,
	.mv-fine {
		font-size: 0.75rem;
		color: var(--muted);
	}
	.mv-note {
		color: var(--muted);
	}
	.mv-block {
		margin-block-start: 14px;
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
		margin-block-end: 4px;
	}
</style>
