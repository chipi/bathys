<script lang="ts">
	import PageHead from '#lib/components/shell/PageHead.svelte';
	import Contents from '#lib/components/data/Contents.svelte';
	import Head from '#lib/components/data/Head.svelte';
	import Pages from '#lib/components/data/Pages.svelte';
	import { data as words } from '#lib/strings/index.ts';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const text = words.colophon;
	const SHOWN = 8;
</script>

<PageHead title={text.title} description={text.line} />

<main class="vessels pv">
	<Head title={words.pages.colophon} line={text.line} />
	<p class="pv-sum">
		{text.summary}
		{text.reused} <a href="/credits">{words.pages.credits}</a>; {text.cited}
		<a href="/library">{words.pages.library}</a>.
	</p>
	<p class="pv-sum">{text.ai}</p>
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
							<b>{item.name}</b>
							<span>{item.what}</span>
							<span class="stamp">
								{item.made}
								{#if item.link}<a href={item.link.href}>{item.link.label}</a>{/if}
							</span>
							{#if item.on.length}
								<span class="pv-used">
									{text.on}
									<Pages pages={item.on.slice(0, SHOWN)} />
									{#if item.on.length > SHOWN}
										{text.and} {text.more(item.on.length - SHOWN)}
									{/if}
								</span>
							{/if}
						</div>
					</li>
				{/each}
			</ul>
		</section>
	{/each}
</main>
