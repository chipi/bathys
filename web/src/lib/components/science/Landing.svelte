<script lang="ts">
	import type { Snippet } from 'svelte';
	import { listAddress, sectionAddress, termAddress } from '#lib/address.ts';
	import FigureCard from '#lib/components/interactive/FigureCard.svelte';
	import type { FigureCard as Card } from '#lib/components/interactive/types.ts';
	import { interactive, lists, science as words } from '#lib/strings/index.ts';
	import type { Address } from './types.ts';

	interface Props {
		intro: string[] | null;
		start: string | null;
		letters: string[];
		instruments: Address[];
		figures?: Card[];
		contents?: Snippet;
	}

	let { intro, start, letters, instruments, figures = [], contents }: Props = $props();
</script>

<header class="ai-head">
	<h1>{words.name}</h1>
	{#if intro}
		{#each intro as paragraph, k (k)}
			<p class="intro">{paragraph}</p>
		{/each}
	{:else}
		<p class="ai-sub">{words.line}</p>
	{/if}
</header>

{@render contents?.()}

{#if start}
	<p class="start"><a href={start}>{words.startLight} →</a></p>
{/if}

<section class="xs" aria-labelledby="xs-h">
	<h2 id="xs-h" class="vh">{words.crossSection}</h2>
	<div class="xs-col" role="list">
		{#each words.zones as zone, k (zone.id)}
			<div role="listitem">
				<a id={zone.id} class="xs-z xs-{k + 1}" href={sectionAddress('light')}>
					<span class="xs-n">{zone.name}</span>
					<span class="xs-d mono">{zone.depth}</span>
					<span class="xs-w">{zone.line}</span>
				</a>
			</div>
		{/each}
	</div>
	<p class="stamp">{words.zonesStamp}</p>
</section>

{#if figures.length}
	<section aria-labelledby="figures-h">
		<h2 id="figures-h" class="sci-h">{interactive.figures}</h2>
		{#each figures as card (card.href)}
			<FigureCard {card} />
		{/each}
	</section>
{/if}

<section class="also" aria-labelledby="also-h">
	<h2 id="also-h" class="sci-h">{words.alsoHere}</h2>
	<ul role="list">
		<li><a href="/science/articles">{words.index.link}</a></li>
		<li><a href={listAddress('reading')}>{lists.reading.name}</a></li>
		<li><a href={listAddress('watching')}>{lists.watching.name}</a></li>
		<li>
			<a href="/science/glossary">{words.glossary}</a>
			<nav class="letters mono" aria-label={words.letters}>
				{#each letters as letter (letter)}
					<a href={termAddress(`gl-${letter}`)}>{letter}</a>
				{/each}
			</nav>
		</li>
		{#each instruments as instrument (instrument.href)}
			<li><a href={instrument.href}>{instrument.label}</a></li>
		{/each}
	</ul>
</section>

<style>
	.intro {
		margin-top: 12px;
		max-width: 68ch;
		font-size: 1.08rem;
		line-height: 1.65;
	}
	.start {
		margin: 0 0 8px;
	}
	.start a,
	.also a {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		font-weight: 600;
	}
	.also ul {
		list-style: none;
		margin: 0;
		padding: 0;
		max-width: 68ch;
	}
	.also li {
		border-top: 1px solid var(--rule);
	}
	.letters {
		display: flex;
		flex-wrap: wrap;
		padding-bottom: 4px;
	}
	.also .letters a {
		justify-content: center;
		min-width: 44px;
		font-weight: 400;
	}
	a:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 3px;
	}
</style>
