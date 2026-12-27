<script lang="ts">
	import PageHead from '#lib/components/shell/PageHead.svelte';
	import Article from '#lib/components/feature/Article.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<PageHead
	title={`${data.view.title} · Bathys`}
	description={data.view.dek}
	type="article"
	image={data.share}
/>

<!-- A reader who goes to the next journey starts its map and months afresh. -->
{#key data.view.id}
	<Article view={data.view} />
{/key}
