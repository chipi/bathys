<script lang="ts">
	// Replaced when the site is built (src/globals.d.ts).
	/* global __BATHYS_MODEL_PARTS__ */
	import ModelAbout from '#lib/components/model/ModelAbout.svelte';
	import ModelStage from '#lib/components/model/ModelStage.svelte';
	import PartCard from '#lib/components/model/PartCard.svelte';
	import PartsList from '#lib/components/model/PartsList.svelte';
	import ViewLinks from '#lib/components/model/ViewLinks.svelte';
	import PageHead from '#lib/components/shell/PageHead.svelte';
	import Cite from '#lib/components/ui/Cite.svelte';
	import { modelAddress, modelDataAddress, modelSourcesAddress } from '#lib/address.ts';
	import { model as words } from '#lib/strings/model.ts';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	const view = $derived(data.view);

	let selected = $state<string | null>(null);
	let stage = $state<ReturnType<typeof ModelStage>>();
	let drawn = $state<HTMLElement>();
	// Who opened the card from the writer's list, so that closing gives the focus back.
	let from: HTMLElement | null = null;
	const parts = $derived(view.systems.flatMap((system) => system.parts));
	const part = $derived(parts.find((one) => one.id === selected));
	const announce = $derived(
		part
			? words.announce(
					part.name,
					parts.indexOf(part) + 1,
					parts.length,
					part.how ?? words.confidence[part.confidence],
					part.size,
					part.does
				)
			: ''
	);

	// Another craft's page keeps nothing chosen.
	$effect(() => {
		void view.id;
		selected = null;
	});

	function show(id: string) {
		from = document.activeElement as HTMLElement;
		selected = id;
		const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
		drawn?.scrollIntoView({ block: 'start', behavior: still ? 'auto' : 'smooth' });
	}

	function close() {
		selected = null;
		if (from?.isConnected) from.focus();
		else stage?.focus();
		from = null;
	}

	// The writer's list offers to show a part only once there is a model to show it on.
	let ready = $state(false);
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
		<ViewLinks links={data.views} />
		<p class="mv-config">{view.fullName}. {view.configuration}.</p>
		<p class="mv-note">{view.note}</p>
		<p class="stamp mv-review">
			{view.reviewed ? words.reviewed(view.reviewed) : words.unreviewed}
		</p>
	</header>

	<div bind:this={drawn} class="mv-drawn">
		{#key view.id}
			<ModelStage
				bind:this={stage}
				order={parts.map((one) => one.id)}
				{announce}
				onclose={close}
				name={view.name}
				line={view.line}
				still={view.still}
				dataHref={modelDataAddress(view.id)}
				presets={view.presets}
				legend={view.legend}
				bind:selected
				bind:ready
				card={part ? chosen : undefined}
			/>
		{/key}
	</div>

	{#snippet chosen()}
		<PartCard modelId={view.id} part={part!} onclose={close} />
	{/snippet}

	<!-- With no model drawn there is no part to choose: the main ones are named in words. -->
	{#if !ready}
		<section class="mv-summary" aria-labelledby="principal-heading">
			<h2 id="principal-heading">{words.principal}</h2>
			<dl>
				{#each view.principal as one (one.id)}
					<dt>{one.name}</dt>
					<dd>{one.does}</dd>
				{/each}
			</dl>
		</section>
	{/if}

	{#if __BATHYS_MODEL_PARTS__}
		<PartsList systems={view.systems} {selected} onshow={ready ? show : undefined} />
	{/if}
	<ModelAbout
		title={view.aboutTitle}
		paragraphs={view.about}
		sources={view.sources.length}
		sourcesHref={modelSourcesAddress(view.id)}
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
	.mv-summary {
		max-inline-size: 72ch;
	}
	.mv-summary h2 {
		margin-block-end: 8px;
	}
	dl {
		margin: 0;
	}
	dt {
		font-weight: 600;
	}
	dd {
		margin: 0 0 8px;
	}
	.mv-drawn {
		scroll-margin-block-start: 72px;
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
