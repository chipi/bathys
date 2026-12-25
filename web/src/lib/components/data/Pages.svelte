<script lang="ts">
	import type { Page } from './types.ts';

	let { pages }: { pages: Page[] } = $props();
</script>

{#each pages as page, k (k)}
	{k ? ', ' : ''}{#if page.href}<a href={page.href}>{page.title}</a>{:else}{page.title}{/if}
{/each}
