<script lang="ts">
	import { page } from '$app/state';
	import { headOf, SITE, type HeadInput } from '#lib/head.ts';

	// `tagsOnly` is for a page that writes its own title and description.
	let { tagsOnly = false, ...input }: HeadInput & { tagsOnly?: boolean } = $props();

	const head = $derived(headOf(input, SITE, SITE ? page.url.pathname : '/'));
</script>

<svelte:head>
	{#if !tagsOnly}
		<title>{head.title}</title>
		<meta name="description" content={head.description} />
	{/if}
	{#if head.noindex}<meta name="robots" content="noindex" />{/if}
	{#if head.canonical}<link rel="canonical" href={head.canonical} />{/if}
	{#each head.og as [property, content] (property)}
		<meta {property} {content} />
	{/each}
	{#each head.twitter as [name, content] (name)}
		<meta {name} {content} />
	{/each}
</svelte:head>
