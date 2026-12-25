<script lang="ts">
	import Article from '#lib/components/science/Article.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<svelte:head>
	<title>{data.article.title} · Bathys</title>
	<meta name="description" content={data.article.line} />
</svelte:head>

<main class="atlas sci" data-reg="2">
	{#key data.article.title}
		<Article article={data.article} />
	{/key}
</main>
