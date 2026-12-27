<script lang="ts">
	import PageHead from '#lib/components/shell/PageHead.svelte';
	import { imageAttrs } from '#lib/pictures.ts';
	import Contents from '#lib/components/data/Contents.svelte';
	import Head from '#lib/components/data/Head.svelte';
	import Out from '#lib/components/data/Out.svelte';
	import Pages from '#lib/components/data/Pages.svelte';
	import { data as words } from '#lib/strings/index.ts';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const text = words.credits;
</script>

<PageHead title={text.title} description={text.line} />

<main class="vessels pv">
	<Head title={words.pages.credits} line={text.line} />
	{#if data.sections.length}
		<p class="pv-sum">
			<b>{data.count}</b>
			{text.images(data.count)}
			{text.from} <b>{data.sections.length}</b>
			{text.sources(data.sections.length)}. {text.endorsement}
		</p>
		<Contents sections={data.sections} />
		{#each data.sections as section (section.id)}
			<section class="pv-src" id={section.id} aria-labelledby="{section.id}-h">
				<header>
					<h2 id="{section.id}-h">{section.name}</h2>
					<p class="stamp">
						{section.licences}
						{#if section.host}
							· <Out href={section.host.url} text={section.host.name} />
						{/if}
					</p>
				</header>
				{#if section.note}
					<p class="pv-sum">{section.note}</p>
				{/if}
				<ul class="pv-list">
					{#each section.items as item (item.key)}
						<li class="pv-img" id={item.key}>
							{#if item.thumb}
								<img
									width="96"
									height="64"
									{...imageAttrs(item.thumb, '96px')}
									src={item.thumb}
									alt=""
									style:object-position={item.focal &&
										`${item.focal[0] * 100}% ${item.focal[1] * 100}%`}
								/>
							{:else}
								<span></span>
							{/if}
							<div>
								<b>{item.title}</b>
								<span>{item.author}</span>
								<span class="stamp">
									{#if item.licenceUrl}
										<Out
											href={item.licenceUrl}
											text={item.licence}
											label={text.licenceOf(item.licence)}
										/>
									{:else}
										{item.licence}
									{/if}
									{#if item.original}
										· <Out
											href={item.original}
											text={text.original}
											label={text.originalOf(item.title)}
										/>
									{/if}
									{#if item.checkedAgainst}
										· {text.checkedAgainst}
										<Out href={item.checkedAgainst.url} text={item.checkedAgainst.name} />
									{/if}
									{#if item.modifications}
										· {text.changed(item.modifications)}
									{/if}
								</span>
								<span class="pv-used">{text.usedOn} <Pages pages={item.usedOn} /></span>
							</div>
						</li>
					{/each}
				</ul>
			</section>
		{/each}
	{/if}
</main>
