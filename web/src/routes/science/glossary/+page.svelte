<script lang="ts">
	import PageHead from '#lib/components/shell/PageHead.svelte';
	import Glossary from '#lib/components/science/Glossary.svelte';
	import ScienceFrame from '#lib/components/science/ScienceFrame.svelte';
	import { science as words } from '#lib/strings/index.ts';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<PageHead title={`${words.glossary} · ${words.name} · Bathys`} description={words.glossaryLine} />

<main class="atlas sci" data-reg="2">
	<ScienceFrame tree={data.tree} here="/science/glossary">
		{#snippet children(contents)}
			<p class="crumb"><a href="/science">{words.name}</a> / {words.glossary}</p>
			{@render contents()}
			<Glossary letters={data.letters} />
		{/snippet}
	</ScienceFrame>
</main>
