<script lang="ts">
	import PageHead from '#lib/components/shell/PageHead.svelte';
	import { atlas } from '#lib/strings/index.ts';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	const words = $derived(atlas.kinds[data.kind]);
</script>

<!-- The catalogue is drawn by the layout, so that it stays in place while an entry is open over it. -->
<PageHead title={`${words.name} · Bathys`} description={words.intro} />
