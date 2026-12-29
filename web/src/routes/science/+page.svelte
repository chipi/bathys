<script lang="ts">
	import PageHead from '#lib/components/shell/PageHead.svelte';
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { forwarded } from '#lib/components/science/former.ts';
	import Landing from '#lib/components/science/Landing.svelte';
	import ScienceFrame from '#lib/components/science/ScienceFrame.svelte';
	import { science } from '#lib/strings/index.ts';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	function forward() {
		const to = forwarded(location.hash, data.former);
		if (!to) return;
		const [path, hash] = to.split('#');
		goto(path + location.search + (hash ? `#${hash}` : ''), { replace: true });
	}

	onMount(forward);
</script>

<svelte:window onhashchange={forward} />

<PageHead title={science.title} description={science.line} />

<main class="atlas sci" data-reg="2">
	<ScienceFrame tree={data.tree} here="/science">
		{#snippet children(contents)}
			<Landing
				intro={data.intro}
				start={data.start}
				letters={data.letters}
				instruments={data.instruments}
				figures={data.figures}
				{contents}
			/>
		{/snippet}
	</ScienceFrame>
</main>
