<script lang="ts">
	import { FOOT, metresOf } from '#lib/components/interactive/section.ts';
	import DiveStage from '#lib/components/model/DiveStage.svelte';
	import Latin from '#lib/components/model/Latin.svelte';
	import ViewLinks from '#lib/components/model/ViewLinks.svelte';
	import PageHead from '#lib/components/shell/PageHead.svelte';
	import { model as words } from '#lib/strings/model.ts';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	const number = new Intl.NumberFormat('en-GB');
</script>

<PageHead
	title={words.dive.pageTitle(data.fullName)}
	description={data.note}
	type="article"
	image={data.share}
/>

<main class="mv-dive">
	<header>
		<p class="stamp mv-back"><a href={data.model}>← {words.views.craft}</a></p>
		<h1>{words.dive.tab}</h1>
		<ViewLinks links={data.views} />
		<p class="mv-line">{data.fullName}. {data.note}</p>
	</header>

	{#key data.id}
		<DiveStage name={data.fullName} dive={data.dive} dataHref={data.dataHref} still={data.still} />
	{/key}

	{#if data.ours}<p class="mv-line">{data.ours}</p>{/if}

	<!-- The day in words: the whole scene, for a reader who does not see or run it. -->
	<section aria-labelledby="stops-heading">
		<h2 id="stops-heading">{words.dive.stops}</h2>
		<ol>
			{#each data.dive.stops as stop (stop.id)}
				<li>
					<h3>{stop.title}</h3>
					<p class="stamp">
						{#if data.dive.own}
							{words.dive.metres(number.format(Math.round(stop.feet! * FOOT)))}
							({words.dive.feet(number.format(stop.feet!))}){stop.clock ? `, ${stop.clock}` : ''}
						{:else}
							{stop.feet === undefined
								? stop.clock
								: words.dive.at(stop.clock, words.dive.metres(number.format(metresOf(stop.feet))))}
						{/if}
					</p>
					<p>{stop.text}</p>
					{#if data.dive.seen[stop.id]}<p><Latin text={data.dive.seen[stop.id]} /></p>{/if}
					{#if stop.quote}
						<blockquote>
							<p>“{stop.quote.text}”</p>
							<cite>{stop.quote.by}</cite>
						</blockquote>
					{/if}
					{#if data.dive.own}
						<p class="stamp">
							{words.dive.told}:
							{#each stop.told as source, at (at)}
								{at ? '; ' : ''}<a href={source.href}>{source.label}</a>
							{/each}
						</p>
					{/if}
				</li>
			{/each}
		</ol>
		{#if data.inside.length}
			<h3>{words.dive.sphere}</h3>
			{#each data.inside as said (said)}<p class="mv-line">{said}</p>{/each}
		{/if}
	</section>
</main>

<style>
	.mv-dive {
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
	blockquote {
		margin: 6px 0 0;
		color: var(--muted);
	}
	cite {
		font-size: 0.8rem;
	}
</style>
