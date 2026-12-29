<script lang="ts">
	import PageHead from '#lib/components/shell/PageHead.svelte';
	import Cite from '#lib/components/ui/Cite.svelte';
	import { modelSourcesAddress, sourceAnchor } from '#lib/address.ts';
	import { model as words } from '#lib/strings/model.ts';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<PageHead
	title={words.sourcesPage.pageTitle(data.fullName)}
	description={words.sourcesPage.line(data.fullName)}
	type="article"
	image={data.share}
/>

<main class="mv-sources">
	<header>
		<p class="stamp mv-back"><a href={data.model}>← {words.sourcesPage.back}</a></p>
		<h1>{words.sources}</h1>
		<p class="mv-line">{words.sourcesPage.line(data.fullName)}</p>
		<p class="stamp mv-review">
			{data.reviewed ? words.reviewed(data.reviewed) : words.unreviewed}
		</p>
	</header>

	<p class="mv-counts">{data.counts}</p>

	<ol>
		{#each data.sources as source (source.id)}
			<li id={sourceAnchor(source.id)}>
				<strong>{source.short}.</strong>
				{source.label}&nbsp;<a
					href={source.url}
					target="_blank"
					rel="noopener noreferrer external"
					aria-label={words.open_source(source.short)}>↗</a
				>
			</li>
		{/each}
	</ol>

	<section aria-labelledby="finishes-heading">
		<h2 id="finishes-heading">{words.finishes}</h2>
		<ul>
			{#each data.finishes as finish (finish.evidence)}
				<li>{words.finishGroup(finish.evidence, finish.names.join(', '))}</li>
			{/each}
		</ul>
	</section>

	<Cite title={data.fullName} path={modelSourcesAddress(data.id)} date={data.reviewed} />
</main>

<style>
	.mv-sources {
		max-inline-size: 72ch;
		margin-inline: auto;
		padding: 16px var(--gutter) 48px;
	}
	h1 {
		font-size: clamp(2rem, 5vw, 3.2rem);
		margin-block: 0 8px;
	}
	p {
		margin: 0 0 6px;
	}
	.mv-counts {
		margin-block-start: 16px;
	}
	h2 {
		margin-block: 24px 8px;
		font-size: 1.2rem;
	}
	ul {
		padding-inline-start: 1.4em;
		margin: 0 0 24px;
	}
	ul li {
		margin-block-end: 8px;
		overflow-wrap: anywhere;
	}
	.mv-line {
		color: var(--muted);
	}
	.mv-back,
	.mv-review {
		font-size: 0.75rem;
		color: var(--muted);
	}
	ol {
		padding-inline-start: 2em;
		margin-block: 24px;
	}
	ol li {
		margin-block-end: 8px;
		padding: 4px 8px;
		border-radius: 6px;
		overflow-wrap: anywhere;
		/* An entry linked to from a part's card stands below the site's head, and is marked. */
		scroll-margin-block-start: 88px;
	}
	ol li:target {
		background: var(--row-on);
		outline: 1px solid var(--accent);
	}
</style>
