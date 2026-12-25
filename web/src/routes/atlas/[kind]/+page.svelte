<script lang="ts">
	import { atlas } from '#lib/strings/index.ts';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	const words = $derived(atlas.kinds[data.kind]);
</script>

<!-- The catalogue is drawn by the layout, so that it stays in place while an entry is open over it. -->
<svelte:head>
	<title>{words.name} · Bathys</title>
	<meta name="description" content={words.intro} />
</svelte:head>
