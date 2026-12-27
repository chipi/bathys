<script lang="ts">
	import type { Component } from 'svelte';
	import Head from '#lib/components/data/Head.svelte';
	import { data as words } from '#lib/strings/index.ts';
	import { privacyFor, type Collected } from '#lib/strings/privacy.ts';

	let { on, Choice }: { on: Collected; Choice?: Component } = $props();
	const text = $derived(privacyFor(on));
</script>

<main class="vessels pv">
	<Head title={words.pages.privacy} line={text.line} />
	{#each text.sections as section (section.id)}
		<section class="pv-src" id={section.id} aria-labelledby="{section.id}-h">
			<header>
				<h2 id="{section.id}-h">{section.name}</h2>
			</header>
			{#each section.paragraphs as paragraph, k (k)}
				<p class="pv-sum">{paragraph}</p>
			{/each}
			{#if section.id === 'visits' && Choice}
				<Choice />
			{/if}
		</section>
	{/each}
	<section class="pv-src" id="changes" aria-labelledby="changes-h">
		<header>
			<h2 id="changes-h">{text.changes}</h2>
		</header>
		{#if text.later}
			<p class="pv-sum">{text.later}</p>
		{/if}
		<p class="stamp">{text.dated}</p>
	</section>
</main>

<style>
	/* No summary stands between the head and the first section, as it does on the Colophon. */
	.pv-src:first-of-type {
		margin-block-start: 28px;
	}
</style>
