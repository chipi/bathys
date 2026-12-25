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

<section class="glossary" aria-labelledby="gl-h">
	<h2 id="gl-h">{words.glossary}</h2>
	<p class="ai-sub">{words.glossaryLine}</p>
	<nav class="gl-index" aria-label={words.letters}>
		{#each letters as { letter } (letter)}
			<a href="#gl-{letter}">{letter}</a>
		{/each}
	</nav>
	{#each letters as { letter, terms } (letter)}
		<h3 class="gl-letter" id="gl-{letter}">{letter}</h3>
		<dl class="gl-list">
			{#each terms as term (term.id)}
				<div id={term.id} class={{ arrived: arrived === term.id }}>
					<dt>{term.t}</dt>
					<dd>
						{term.d}{#if term.see}<span class="gl-see">{term.see}</span>{/if}
					</dd>
				</div>
			{/each}
		</dl>
	{/each}
</section>

<style>
	.arrived {
		outline: 1px solid var(--accent);
		outline-offset: 6px;
		border-radius: 4px;
	}
</style>
