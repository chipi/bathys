<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import { science as words } from '#lib/strings/index.ts';
	import type { GlossaryLetter } from './types.ts';

	let { letters }: { letters: GlossaryLetter[] } = $props();

	// A link followed inside the app does not move `:target`, so the term it names is marked here.
	let arrived = $state('');
	const arrive = () => (arrived = location.hash.slice(1));
	afterNavigate(arrive);
</script>

<svelte:window onhashchange={arrive} />

<header class="ai-head">
	<h1 id="gl-h">{words.glossary}</h1>
	<p class="ai-sub">{words.glossaryLine}</p>
</header>

<section class="glossary" aria-labelledby="gl-h">
	<nav class="gl-index" aria-label={words.letters}>
		{#each letters as { letter } (letter)}
			<a href="#gl-{letter}">{letter}</a>
		{/each}
	</nav>
	{#each letters as { letter, terms } (letter)}
		<h2 class="gl-letter" id="gl-{letter}">{letter}</h2>
		<dl class="gl-list">
			{#each terms as term (term.id)}
				<div id={term.id} class={{ arrived: arrived === term.id }}>
					<dt>{term.t}</dt>
					<dd>
						{term.d + ' '}{#if term.see.length}<span class="gl-see"
								>{words.seeAlso}
								{#each term.see as name, i (term.seeIds[i])}{i ? ', ' : ''}<a
										href="#{term.seeIds[i]}">{name}</a
									>{/each}.</span
							>{/if}
						{#if term.article}
							<p class="gl-more"><a href={term.article.href}>{term.article.label}</a></p>
						{/if}
						{#if term.sources.length}
							<p class="gl-src stamp">
								{words.termSource}
								{#each term.sources as source, i (i)}{i ? ' · ' : ''}<a
										href={source.url}
										target="_blank"
										rel="noopener noreferrer external">{source.label} ↗</a
									>{/each}
							</p>
						{/if}
					</dd>
				</div>
			{/each}
		</dl>
	{/each}
</section>

<style>
	.gl-more,
	.gl-src {
		margin: 6px 0 0;
	}
	.gl-src {
		overflow-wrap: anywhere;
	}
	a:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 3px;
	}
	@media (max-width: 699px) {
		.gl-more a {
			display: inline-block;
			padding-block: 11px;
		}
	}
	/* Below the width of the tree's column every letter is a target of 44 px. */
	@media (max-width: 959px) {
		.gl-index {
			gap: 0;
		}
		.gl-index a {
			display: inline-grid;
			place-items: center;
			min-width: 44px;
			min-height: 44px;
		}
	}
	.arrived {
		outline: 1px solid var(--accent);
		outline-offset: 6px;
		border-radius: 4px;
	}
</style>
