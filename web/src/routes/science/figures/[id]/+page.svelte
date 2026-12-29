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

<main class="atlas sci" data-reg="2">
	<Frame figure={data.figure}>
		{#key data.figure.id}
			<Column column={data.figure.column} />
		{/key}
	</Frame>
</main>
