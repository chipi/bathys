<script lang="ts">
	import PageHead from '#lib/components/shell/PageHead.svelte';
	import WatchPage from '#lib/components/watch/WatchPage.svelte';
	import { watch as words, watched } from '#lib/strings/watch.ts';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<PageHead
	title={`${watched[data.id].name} · ${words.name} · Bathys`}
	description={watched[data.id].line}
/>

{#key data.id}
	<WatchPage id={data.id} figures={data.figures} articles={data.articles} />
{/key}
