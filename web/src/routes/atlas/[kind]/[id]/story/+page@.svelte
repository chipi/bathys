<script lang="ts">
	import Article from '#lib/components/feature/Article.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<svelte:head>
	<title>{data.view.title} · Bathys</title>
	<meta name="description" content={data.view.dek} />
</svelte:head>

<!-- A reader who goes to the next journey starts its map and months afresh. -->
{#key data.view.id}
	<Article view={data.view} />
{/key}
