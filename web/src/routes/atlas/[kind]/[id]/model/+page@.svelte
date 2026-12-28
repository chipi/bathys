<script lang="ts">
	import ModelAbout from '#lib/components/model/ModelAbout.svelte';
	import ModelStage from '#lib/components/model/ModelStage.svelte';
	import PartsList from '#lib/components/model/PartsList.svelte';
	import PageHead from '#lib/components/shell/PageHead.svelte';
	import Cite from '#lib/components/ui/Cite.svelte';
	import { modelAddress } from '#lib/address.ts';
	import { model as words } from '#lib/strings/model.ts';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	const view = $derived(data.view);
</script>

<PageHead
	title={words.pageTitle(view.fullName)}
	description={view.line}
	type="article"
	image={data.share}
/>

<main class="mv">
	<header>
		<p class="stamp mv-back"><a href={data.entry.href}>← {words.back(data.entry.name)}</a></p>
		<h1>{view.title}</h1>
		<p class="mv-config">{view.fullName}. {view.configuration}.</p>
		<p class="mv-note">{view.note}</p>
		<p class="stamp mv-review">
			{view.reviewed ? words.reviewed(view.reviewed) : words.unreviewed}
		</p>
	</header>

	{#key view.id}
		<ModelStage name={view.name} still={view.still} />
	{/key}

	<PartsList systems={view.systems} />
	<ModelAbout
		title={view.aboutTitle}
		paragraphs={view.about}
		invented={view.invented}
		finishes={view.finishes}
		sources={view.sources}
	/>
	<Cite title={view.fullName} path={modelAddress(view.id)} date={view.reviewed} />
</main>

<style>
	.mv {
		max-inline-size: 1200px;
		margin-inline: auto;
		padding: 16px var(--gutter) 48px;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 20px;
	}
	h1 {
		font-size: clamp(2rem, 5vw, 3.2rem);
		margin-block: 0 8px;
	}
	p {
		margin: 0 0 6px;
		max-inline-size: 72ch;
	}
	.mv-config {
		color: var(--muted);
	}
	.mv-review,
	.mv-back {
		font-size: 0.75rem;
		color: var(--muted);
	}
</style>
