<script lang="ts">
	import { listAddress } from '#lib/address.ts';
	import PageHead from '#lib/components/shell/PageHead.svelte';
	import Contents from '#lib/components/data/Contents.svelte';
	import Head from '#lib/components/data/Head.svelte';
	import Out from '#lib/components/data/Out.svelte';
	import Pages from '#lib/components/data/Pages.svelte';
	import { data as words, lists } from '#lib/strings/index.ts';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const text = words.library;
</script>

<PageHead title={text.title} description={text.line} />

<main class="vessels pv">
	<Head title={words.pages.library} line={text.line} />
	<p class="pv-lists">
		{text.others}
		<a href={listAddress('reading')}>{lists.reading.name}</a>
		<a href={listAddress('watching')}>{lists.watching.name}</a>
	</p>
	{#if data.sections.length}
		<p class="pv-sum">
			<b>{data.count}</b>
			{text.sources(data.count)}
			{text.in} <b>{data.sections.length}</b>
			{text.kinds(data.sections.length)}. {text.original}
		</p>
		<Contents sections={data.sections} />
		{#each data.sections as section (section.id)}
			<section class="pv-src" id={section.id} aria-labelledby="{section.id}-h">
				<header>
					<h2 id="{section.id}-h">{section.name}</h2>
				</header>
				<ul class="pv-list">
					{#each section.items as item, k (k)}
						<li>
							<div>
								<Out href={item.url} text={item.label} class="pv-out" />
								<span class="stamp">{item.host}</span>
								<span class="pv-used">{text.from} <Pages pages={item.citedBy} /></span>
							</div>
						</li>
					{/each}
				</ul>
			</section>
		{/each}
	{/if}
</main>

<style>
	.pv-lists a {
		display: inline-block;
		min-height: 44px;
		padding-block: 10px;
		margin-right: 16px;
	}
	/* The pages that cite a link are a list of places to go, not running text: each takes a finger. */
	@media (max-width: 959px) {
		.pv-used :global(a) {
			display: inline-block;
			min-width: 44px;
			padding-block: 12px;
		}
	}
</style>
