<script lang="ts">
	import Column from '#lib/components/interactive/Column.svelte';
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
			<Column column={data.figure.column} />
		{/key}
	</Frame>
</main>
