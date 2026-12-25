<script lang="ts">
	import Contents from '#lib/components/data/Contents.svelte';
	import Head from '#lib/components/data/Head.svelte';
	import Out from '#lib/components/data/Out.svelte';
	import Pages from '#lib/components/data/Pages.svelte';
	import { data as words } from '#lib/strings/index.ts';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const text = words.library;
</script>

<svelte:head>
	<title>{text.title}</title>
	<meta name="description" content={text.line} />
</svelte:head>

<main class="vessels pv">
	<Head title={words.pages.library} line={text.line} />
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
					{#each section.items as item (item.url)}
						<li>
							<div>
								<Out href={item.url} text={item.label} class="pv-out" />
								<span class="stamp">{item.host} · {text.unchecked}</span>
								<span class="pv-used">{text.from} <Pages pages={item.citedBy} /></span>
							</div>
						</li>
					{/each}
				</ul>
			</section>
		{/each}
	{/if}
</main>
