<script lang="ts">
	import { sectionAddress } from '#lib/address.ts';
	import { science as words } from '#lib/strings/index.ts';
	import Glossary from './Glossary.svelte';
	import type { GlossaryLetter, SectionCard } from './types.ts';

	let { sections, glossary }: { sections: SectionCard[]; glossary: GlossaryLetter[] } = $props();
</script>

<header class="ai-head">
	<h1>{words.name}</h1>
	<p class="ai-sub">{words.line}</p>
</header>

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

<h2 class="sci-h">{words.sections}</h2>
<p class="ai-sub">{words.sectionsLine}</p>
<ul class="sci-grid" role="list">
	{#each sections as section (section.href)}
		<li>
			<a class="sci-card" href={section.href}>
				<span class="sci-n mono">{section.number}</span>
				<b>{section.name}</b>
				<span>{section.line}</span>
				<span class="stamp">{section.count}</span>
			</a>
		</li>
	{/each}
</ul>
<p class="sci-all"><a href="/science/articles">{words.index.link}</a></p>

<Glossary letters={glossary} />

<style>
	.sci-all {
		margin-block: 20px;
	}
	.sci-all a {
		display: inline-block;
		min-height: 44px;
		line-height: 44px;
		font-weight: 600;
	}
	a:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 3px;
	}
</style>
