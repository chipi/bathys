<script lang="ts">
	import VisitStage from '#lib/components/site/VisitStage.svelte';
	import PageHead from '#lib/components/shell/PageHead.svelte';
	import { film as filmWords } from '#lib/strings/film.ts';
	import { site as words } from '#lib/strings/site.ts';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<PageHead
	title={words.pageTitle(data.fullName)}
	description={data.note}
	type="article"
	image={data.share}
/>

<main class="mv-site">
	<header>
		<p class="stamp mv-back"><a href={data.back}>← {words.back}</a></p>
		<h1>{words.visit}</h1>
		<p class="mv-line">{data.line}</p>
	</header>

	<!-- A link to a stop lands on the stage, which opens there. -->
	{#each data.stops as stop (stop.id)}<span id={stop.id}></span>{/each}

	{#key data.id}
		<VisitStage
			name={data.fullName}
			dataHref={data.dataHref}
			craftHref={data.craftHref}
			still={data.still}
			stops={data.stops}
			id={data.id}
			films={data.films}
		/>
	{/key}
	{#if data.still}<p class="stamp mv-credit credit">{data.still.credit}</p>{/if}
	<p class="mv-line">{data.moment} {data.note}</p>

	<section aria-labelledby="stops-heading">
		<h2 id="stops-heading">{words.stops}</h2>
		<ol>
			{#each data.stops as stop (stop.id)}
				<li>
					<h3>{stop.title}</h3>
					<p>{stop.text}</p>
					<p class="stamp">
						{words.told}:
						{#each stop.sources as source, at (source.id)}
							{at ? '; ' : ''}<a href="#src-{source.id}">{source.text}</a>
						{/each}
					</p>
				</li>
			{/each}
		</ol>
	</section>

	{#each data.films as one (one.id)}
		<section class="mv-films" aria-labelledby="film-{one.id}">
			<h2 id="film-{one.id}">{one.title}, {filmWords.words}</h2>
			<p>{one.mark} {one.note}</p>
			<ol>
				{#each one.shots as shot (shot.id)}
					<li>
						{#if shot.still}<img src={shot.still.src} alt={shot.still.alt} loading="lazy" />{/if}
						<p>{shot.text}</p>
						<p class="stamp">
							{filmWords.status[shot.status]} · {words.told}:
							{#each shot.sources as source, at (source.id)}
								{at ? '; ' : ''}<a href="#src-{source.id}">{source.text}</a>
							{/each}
						</p>
					</li>
				{/each}
			</ol>
			{#if one.card}
				<p>
					{one.card.text}
					<span class="stamp">
						{#each one.card.sources as source, at (source.id)}
							{at ? '; ' : ''}<a href="#src-{source.id}">{source.text}</a>
						{/each}
					</span>
				</p>
			{/if}
		</section>
	{/each}

	{#if data.thenNow}
		<section class="mv-then" aria-labelledby="then-heading">
			<h2 id="then-heading">{data.thenNow.title}</h2>
			<p>{data.thenNow.text}</p>
			<div>
				{#each [{ label: data.thenNow.then_label, picture: data.thenNow.before }, { label: data.thenNow.now_label, picture: data.thenNow.after }] as side (side.label)}
					<figure>
						<img src={side.picture.src} alt={side.picture.alt} loading="lazy" />
						<figcaption>
							{side.label}
							<span class="stamp">
								{#if side.picture.source}
									<a href={side.picture.source} rel="external">{side.picture.credit}</a>
								{:else}
									{side.picture.credit}
								{/if}
							</span>
						</figcaption>
					</figure>
				{/each}
			</div>
		</section>
	{/if}

	<section aria-labelledby="things-heading">
		<h2 id="things-heading">{words.things}</h2>
		<dl>
			{#each data.things as thing (thing.name)}
				<dt>
					{#if thing.asset && data.assetLinks[thing.asset]}
						<a href={data.assetLinks[thing.asset]}>{thing.name}</a>
					{:else}
						{thing.name}
					{/if}
				</dt>
				<dd>
					{thing.how}
					<span class="stamp">
						{#each thing.sources as source, at (source.id)}
							{at ? '; ' : ''}<a href="#src-{source.id}">{source.text}</a>
						{/each}
					</span>
				</dd>
			{/each}
		</dl>
	</section>

	<section aria-labelledby="about-heading">
		<h2 id="about-heading">{words.about}</h2>
		{#each data.about as said (said)}<p>{said}</p>{/each}
	</section>

	<section aria-labelledby="sources-heading">
		<h2 id="sources-heading">{words.sources}</h2>
		<ul>
			{#each data.sources as source (source.id)}
				<li id="src-{source.id}"><a href={source.url} rel="external">{source.label}</a></li>
			{/each}
		</ul>
	</section>
</main>

<style>
	.mv-site {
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
	.mv-credit {
		margin-block: -24px 12px;
	}
	section {
		max-inline-size: 72ch;
	}
	ol {
		padding-inline-start: 1.4em;
	}
	li {
		margin-block-end: 16px;
	}
	h3 {
		margin-block: 0 2px;
		font-size: 1.1rem;
	}
	li p {
		margin: 0 0 4px;
	}
	.mv-films {
		max-inline-size: none;
	}
	.mv-films ol {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 16rem), 1fr));
		gap: 16px;
		padding: 0;
		list-style-position: inside;
	}
	.mv-films img {
		inline-size: 100%;
		aspect-ratio: 16 / 10;
		object-fit: cover;
		border-radius: var(--radius-img);
	}
	.mv-then {
		max-inline-size: none;
	}
	.mv-then > div {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 26rem), 1fr));
		gap: 16px;
	}
	figure {
		margin: 0;
	}
	figure img {
		inline-size: 100%;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: var(--radius-img);
	}
	figcaption span {
		display: block;
	}
	dt {
		margin-block-start: 12px;
		font-weight: 600;
	}
	dd {
		margin: 2px 0 0;
	}
	dd span {
		display: block;
	}
</style>
