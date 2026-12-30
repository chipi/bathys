<script lang="ts">
	import Column from '#lib/components/interactive/Column.svelte';
	import YearChart from '#lib/components/interactive/YearChart.svelte';
	import TimeMap from '#lib/components/interactive/TimeMap.svelte';
	import Section from '#lib/components/interactive/Section.svelte';
	import Frame from '#lib/components/interactive/Frame.svelte';
	import PageHead from '#lib/components/shell/PageHead.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<PageHead
	title={`${data.figure.title} · Bathys`}
	description={data.figure.line}
	type="article"
	image={data.share}
/>

<!-- The head's words wrap differently in the stand-in face on a narrow screen, and the column below
would move when the real one arrived. -->
<svelte:head>
	<link
		rel="preload"
		href="/fonts/figtree-var.woff2"
		as="font"
		type="font/woff2"
		crossorigin="anonymous"
	/>
</svelte:head>

<main class="atlas sci" data-reg="2">
	<Frame figure={data.figure}>
		{#key data.figure.id}
			{#if data.figure.column}
				<Column column={data.figure.column} />
			{:else if data.figure.section}
				<Section section={data.figure.section} />
			{:else if data.figure.years}
				<YearChart id={data.figure.id} years={data.figure.years} />
			{:else if data.figure.map}
				<TimeMap id={data.figure.id} map={data.figure.map} />
			{/if}
		{/key}
	</Frame>
</main>
