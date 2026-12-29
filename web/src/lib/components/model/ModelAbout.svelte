<script lang="ts">
	import { model as words } from '#lib/strings/model.ts';

	interface Props {
		title: string;
		paragraphs: string[];
		invented: string;
		finishes: { evidence: string; names: string[] }[];
		// How many sources there are, and the page that lists them.
		sources: number;
		sourcesHref: string;
	}

	let { title, paragraphs, invented, finishes, sources, sourcesHref }: Props = $props();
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

<p class="stamp mv-sources-link"><a href={sourcesHref}>{words.sourcesCount(sources)}</a></p>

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
	.mv-sources-link {
		color: var(--muted);
		font-size: 0.75rem;
	}
	ul {
		padding-inline-start: 1.4em;
		margin: 0;
	}
	li {
		margin-block-end: 8px;
		overflow-wrap: anywhere;
	}
</style>
