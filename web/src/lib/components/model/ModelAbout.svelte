<script lang="ts">
	import type { Source } from '#lib/model/types.ts';
	import { model as words } from '#lib/strings/model.ts';

	interface Props {
		title: string;
		paragraphs: string[];
		invented: string;
		finishes: { evidence: string; names: string[] }[];
		sources: Source[];
	}

	let { title, paragraphs, invented, finishes, sources }: Props = $props();
</script>

<section aria-labelledby="about-heading">
	<h2 id="about-heading">{title}</h2>
	{#each paragraphs as paragraph, index (index)}<p>{paragraph}</p>{/each}
	<p>{invented}</p>
	<h3>{words.finishes}</h3>
	<ul>
		{#each finishes as finish (finish.evidence)}
			<li>{words.finishGroup(finish.evidence, finish.names.join(', '))}</li>
		{/each}
	</ul>
</section>

<section aria-labelledby="sources-heading">
	<h2 id="sources-heading">{words.sources}</h2>
	<ol>
		{#each sources as source (source.id)}
			<li>
				<strong>{source.short}.</strong>
				{source.label}
				<a
					href={source.url}
					target="_blank"
					rel="noopener noreferrer external"
					aria-label={words.open_source(source.short)}>↗</a
				>
			</li>
		{/each}
	</ol>
</section>

<style>
	section {
		max-inline-size: 72ch;
		margin-block: 32px;
	}
	h2 {
		margin-block-end: 12px;
	}
	h3 {
		margin-block: 16px 8px;
		font-size: 1.05rem;
	}
	ul,
	ol {
		padding-inline-start: 1.4em;
		margin: 0;
	}
	li {
		margin-block-end: 8px;
		overflow-wrap: anywhere;
	}
</style>
