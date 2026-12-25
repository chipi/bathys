<script lang="ts">
	import Section from '#lib/components/science/Section.svelte';
	import { science } from '#lib/strings/index.ts';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<svelte:head>
	<title>{data.section.name} · {science.name} · Bathys</title>
	<meta name="description" content={data.section.line} />
</svelte:head>

<main class="atlas sci" data-reg="2">
	{#key data.section.id}
		<Section section={data.section} />
	{/key}
</main>
