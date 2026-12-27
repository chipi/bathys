<script lang="ts">
	import PageHead from '#lib/components/shell/PageHead.svelte';
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import Landing from '#lib/components/science/Landing.svelte';
	import { science } from '#lib/strings/index.ts';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	onMount(() => {
		const id = location.hash.slice(1);
		if (Object.hasOwn(data.former, id)) goto(data.former[id] + location.search, { replace: true });
	});
</script>

<PageHead title={science.title} description={science.line} />

<main class="atlas sci" data-reg="2">
	<Landing sections={data.sections} glossary={data.glossary} />
</main>
