<script lang="ts">
	import OceanToday from '#lib/components/home/OceanToday.svelte';
	import Onward from '#lib/components/home/Onward.svelte';
	import Opening from '#lib/components/home/Opening.svelte';
	import Zones from '#lib/components/home/Zones.svelte';
	import { home as words } from '#lib/strings/index.ts';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<svelte:head>
	<title>{words.title}</title>
	<meta name="description" content={words.line} />
</svelte:head>

<div class="p-home">
	<main class="home">
		<Opening suggestions={data.suggestions} still={data.still} cited={data.cited} />
		<OceanToday />
		<Zones />
		<Onward pieces={data.pieces} ways={data.ways} />
	</main>
</div>
