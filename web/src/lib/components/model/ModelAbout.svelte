<script lang="ts">
	import { model as words } from '#lib/strings/model.ts';

	interface Props {
		title: string;
		paragraphs: string[];
		// How many sources there are, and the page that lists them.
		sources: number;
		sourcesHref: string;
	}

	let { title, paragraphs, sources, sourcesHref }: Props = $props();
</script>

<section aria-labelledby="about-heading">
	<h2 id="about-heading">{title}</h2>
	{#each paragraphs as paragraph, index (index)}<p>{paragraph}</p>{/each}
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
	.mv-sources-link {
		color: var(--muted);
		font-size: 0.75rem;
	}
</style>
