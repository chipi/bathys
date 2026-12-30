<script lang="ts">
	import ListPage from '#lib/components/science/ListPage.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<ListPage list="watching" {data} />
