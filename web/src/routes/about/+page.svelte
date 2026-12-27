<script lang="ts">
	import PageHead from '#lib/components/shell/PageHead.svelte';
	import Head from '#lib/components/data/Head.svelte';
	import { about as text, data as words, SOURCE_URL } from '#lib/strings/index.ts';
</script>

<PageHead title={text.title} description={text.line} />

<main class="vessels pv">
	<Head title={words.pages.about} line={text.line} />
	{#each text.sections as section (section.id)}
		<section class="pv-src" id={section.id} aria-labelledby="{section.id}-h">
			<header>
				<h2 id="{section.id}-h">{section.name}</h2>
			</header>
			{#each section.paragraphs as paragraph, k (k)}
				<p class="pv-sum">{paragraph}</p>
			{/each}
		</section>
	{/each}
	<section class="pv-src" id={text.open.id} aria-labelledby="{text.open.id}-h">
		<header>
			<h2 id="{text.open.id}-h">{text.open.name}</h2>
		</header>
		<p class="pv-sum">{text.open.licences}</p>
		<p class="pv-sum">{text.open.photographsName} {text.open.photographs}</p>
		<ul class="footer-links" role="list">
			<li>
				<a
					href={SOURCE_URL}
					rel="noopener external"
					aria-label={words.leavesLabel(text.open.source)}>{text.open.source} {words.leaves}</a
				>
			</li>
			<li><a href="/credits">{words.pages.credits}</a></li>
			<li><a href="/colophon">{words.pages.colophon}</a></li>
			<li><a href="/privacy">{words.pages.privacy}</a></li>
		</ul>
	</section>
</main>

<style>
	/* No summary stands between the head and the first section, as it does on the Colophon. */
	.pv-src:first-of-type {
		margin-block-start: 28px;
	}
</style>
