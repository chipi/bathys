<script lang="ts">
	import PageHead from '#lib/components/shell/PageHead.svelte';
	import ScienceFrame from '#lib/components/science/ScienceFrame.svelte';
	import Section from '#lib/components/science/Section.svelte';
	import { sectionAddress } from '#lib/address.ts';
	import { science } from '#lib/strings/index.ts';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<PageHead
	title={`${data.section.name} · ${science.name} · Bathys`}
	description={data.section.line}
/>

<main class="atlas sci" data-reg="2">
	<ScienceFrame tree={data.tree} here={sectionAddress(data.section.id)}>
		{#snippet children(contents)}
			{#key data.section.id}
				<Section section={data.section} {contents} />
			{/key}
		{/snippet}
	</ScienceFrame>
</main>
