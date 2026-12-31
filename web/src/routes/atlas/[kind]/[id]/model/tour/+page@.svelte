<script lang="ts">
	import TourStage from '#lib/components/model/TourStage.svelte';
	import ViewLinks from '#lib/components/model/ViewLinks.svelte';
	import PageHead from '#lib/components/shell/PageHead.svelte';
	import { model as words } from '#lib/strings/model.ts';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<PageHead
	title={words.tour.pageTitle(data.fullName)}
	description={data.note}
	type="article"
	image={data.share}
/>

<main class="mv-tour">
	<header>
		<p class="stamp mv-back"><a href={data.model}>← {words.views.ship}</a></p>
		<h1>{words.tour.tab}</h1>
		<ViewLinks links={data.views} />
		<p class="mv-line">{data.fullName}. {data.note}</p>
	</header>

	{#key data.id}
		<TourStage
			name={data.fullName}
			dataHref={data.dataHref}
			shipHref={data.shipHref}
			craftHref={data.craftHref}
			still={data.still}
			outline={data.outline}
			stops={data.stops}
			where={data.where}
		/>
	{/key}

	<!-- The tour in words: the whole of it, for a reader who does not see or run it. -->
	<section aria-labelledby="stops-heading">
		<h2 id="stops-heading">{words.tour.stops}</h2>
		<ol>
			{#each data.stops as stop (stop.id)}
				<li>
					<h3>{stop.title}</h3>
					<p>{stop.text}</p>
					{#if stop.ours}<p class="mv-line">{stop.ours}</p>{/if}
					<p class="stamp">
						{words.tour.sources}:
						{#each stop.sources as source, at (source.id)}
							{at ? '; ' : ''}<a href="#src-{source.id}">{source.text}</a>
						{/each}
					</p>
				</li>
			{/each}
		</ol>
	</section>

	<section aria-labelledby="about-heading">
		<h2 id="about-heading">{words.tour.about}</h2>
		{#each data.about as said (said)}<p>{said}</p>{/each}
	</section>

	<section aria-labelledby="sources-heading">
		<h2 id="sources-heading">{words.tour.sources}</h2>
		<ul>
			{#each data.sources as source (source.id)}
				<li id="src-{source.id}"><a href={source.url} rel="external">{source.label}</a></li>
			{/each}
		</ul>
	</section>
</main>

<style>
	.mv-tour {
		max-inline-size: 1200px;
		margin-inline: auto;
		padding: 16px var(--gutter) 48px;
	}
	h1 {
		font-size: clamp(2rem, 5vw, 3.2rem);
		margin-block: 0 4px;
	}
	.mv-back,
	.mv-line {
		color: var(--muted);
		margin: 0 0 6px;
		max-inline-size: 80ch;
	}
	.mv-back {
		font-size: 0.75rem;
	}
	section {
		max-inline-size: 72ch;
	}
	ol {
		padding-inline-start: 1.4em;
	}
	li {
		margin-block-end: 20px;
	}
	h3 {
		margin-block: 0 2px;
		font-size: 1.1rem;
	}
	li p {
		margin: 0 0 4px;
	}
</style>
