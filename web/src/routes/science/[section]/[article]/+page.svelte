<script lang="ts">
	import PageHead from '#lib/components/shell/PageHead.svelte';
	import Article from '#lib/components/science/Article.svelte';
	import ScienceFrame from '#lib/components/science/ScienceFrame.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<PageHead
	title={`${data.article.title} · Bathys`}
	description={data.article.line}
	type="article"
	image={data.share}
/>

<main class="atlas sci" data-reg="2">
	<ScienceFrame tree={data.tree} here={data.article.address} article>
		{#snippet children(contents)}
			{#key data.article.title}
				<Article article={data.article} {contents} />
			{/key}
		{/snippet}
	</ScienceFrame>
</main>
