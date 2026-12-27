<script lang="ts">
	import PageHead from '#lib/components/shell/PageHead.svelte';
	import Section from '#lib/components/science/Section.svelte';
	import { science } from '#lib/strings/index.ts';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<PageHead
	title={`${data.section.name} · ${science.name} · Bathys`}
	description={data.section.line}
/>

<main class="atlas sci" data-reg="2">
	{#key data.section.id}
		<Section section={data.section} />
	{/key}
</main>
