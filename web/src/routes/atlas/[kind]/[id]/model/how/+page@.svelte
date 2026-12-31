<script lang="ts">
	import HowStage from '#lib/components/model/HowStage.svelte';
	import ViewLinks from '#lib/components/model/ViewLinks.svelte';
	import PageHead from '#lib/components/shell/PageHead.svelte';
	import { model as words } from '#lib/strings/model.ts';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<PageHead
	title={words.howView.pageTitle(data.fullName)}
	description={data.line}
	type="article"
	image={data.share}
/>

<main class="mv-how">
	<header>
		<p class="stamp mv-back">
			<a href={data.model}>← {data.views[0]?.label ?? words.views.craft}</a>
		</p>
		<h1>{data.title}</h1>
		<ViewLinks links={data.views} />
		<p class="mv-note">{data.fullName}. {data.line} {data.note}</p>
	</header>

	{#key data.id}
		<HowStage
			modelId={data.id}
			name={data.name}
			steps={data.steps}
			full={data.full}
			still={data.still}
			dataHref={data.dataHref}
		/>
	{/key}
</main>

<style>
	.mv-how {
		max-inline-size: 1200px;
		margin-inline: auto;
		padding: 16px var(--gutter) 48px;
	}
	h1 {
		font-size: clamp(2rem, 5vw, 3.2rem);
		margin-block: 0 8px;
	}
	p {
		margin: 0 0 6px;
		max-inline-size: 80ch;
	}
	.mv-back {
		font-size: 0.75rem;
		color: var(--muted);
	}
	.mv-note {
		color: var(--muted);
	}
</style>
