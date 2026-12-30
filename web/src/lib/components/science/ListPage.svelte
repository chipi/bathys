<!-- The reading list and the watch list: one column of sections, each headed beside its entries,
with a drawing of ours before some of them. -->
<script lang="ts">
	import PageHead from '#lib/components/shell/PageHead.svelte';
	import { listAddress } from '#lib/address.ts';
	import { imageAttrs } from '#lib/pictures.ts';
	import type { ListView } from '#lib/server/lists.ts';
	import { lists as words, science } from '#lib/strings/index.ts';

	let { list, data }: { list: 'reading' | 'watching'; data: ListView } = $props();

	const text = $derived(words[list]);
	const other = $derived(list === 'reading' ? 'watching' : 'reading');
</script>

<PageHead title={text.title} description={text.line} />

<main class="atlas sci lists" data-reg="2">
	<p class="crumb"><a href="/science">{science.name}</a> / {text.name}</p>
	<header class="ai-head">
		<h1>{text.name}</h1>
		<p class="ai-sub">{text.line}</p>
		<p class="ours">{words.ours}</p>
		<p class="ours">
			{words.seeAlso} <a href={listAddress(other)}>{words[other].name.toLowerCase()}</a>
			{words.and} <a href="/library">{words.library}</a>
			{words.librarySources}
		</p>
		<p class="ours">{words.covers} <a href="/credits#covers">{words.rights}</a></p>
	</header>

	{#if data.sections.length}
		<nav class="jump" aria-label={words.contents}>
			{#each data.sections as section (section.id)}
				<a href="#{section.id}">{section.title}</a>
			{/each}
		</nav>
	{:else}
		<p>{words.empty}</p>
	{/if}

	{#each data.sections as section (section.id)}
		<section id={section.id} aria-labelledby="{section.id}-h">
			{#if section.figure?.src}
				<figure>
					<img
						src={section.figure.src}
						alt={section.figure.alt}
						{...imageAttrs(section.figure.src, '(max-width: 1120px) 100vw, 1040px')}
					/>
					<figcaption class="stamp">
						{#if section.figure.own}
							{science.illustration}
						{:else if section.figure.credit}
							{section.figure.credit.author} · {section.figure.credit.licence}
						{/if}
					</figcaption>
				</figure>
			{/if}
			<div class="shelf">
				<header>
					<h2 id="{section.id}-h">{section.title}</h2>
					<p>{section.line}</p>
				</header>
				<ul role="list">
					{#each section.entries as entry (entry.id)}
						<li id={entry.id}>
							<div class="cover">
								{#if entry.cover}
									<img src={entry.cover} alt="" {...imageAttrs(entry.cover, '96px')} />
								{:else}
									<svg viewBox="0 0 72 96" aria-hidden="true" data-cover="none">
										<rect x="0.5" y="0.5" width="71" height="95" />
										<path d="M14 52q5.5-5 11 0t11 0t11 0t11 0" />
									</svg>
								{/if}
							</div>
							<div>
								<h3>{entry.title}</h3>
								<p class="by">{entry.by}</p>
								<p class="about">{entry.about}</p>
								<p class="facts mono">{entry.facts.join(' · ')}</p>
								<p class="open">
									<a href={entry.url} rel="external noopener">
										{entry.link}<span class="vh">: {entry.title}</span> ↗
									</a>
									{#if entry.access}<span class="access">{entry.access}</span>{/if}
								</p>
								{#if entry.goes.length}
									<p class="goes">
										{words.goes}
										{#each entry.goes as link, k (link.href)}
											<a href={link.href}>{link.label}</a>{k < entry.goes.length - 1 ? ', ' : ''}
										{/each}
									</p>
								{/if}
							</div>
						</li>
					{/each}
				</ul>
			</div>
		</section>
	{/each}

	{#if data.sections.length}
		<p class="proof">
			<a href="/library">{words.proof}</a>
			{data.reviewed ? science.reviewed(data.reviewed) : science.unreviewed}
		</p>
	{/if}
</main>

<style>
	:global(main.atlas.sci.lists) {
		max-width: 1120px;
	}
	.ours {
		max-width: 68ch;
		color: var(--muted);
		font-size: 0.95rem;
	}
	.jump {
		display: flex;
		flex-wrap: wrap;
		column-gap: 24px;
		margin-top: 8px;
		border-block: 1px solid var(--rule);
	}
	.jump a {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
	}
	section {
		padding-top: 64px;
		scroll-margin-top: 16px;
	}
	figure {
		margin: 0 0 24px;
	}
	figure img {
		display: block;
		width: 100%;
		height: auto;
		border-radius: 2px;
	}
	.shelf {
		display: grid;
		gap: 24px;
		border-top: 1px solid var(--rule);
		padding-top: 20px;
	}
	.shelf header h2 {
		margin: 0;
		font-size: clamp(1.75rem, 3.4vw, 2.5rem);
	}
	.shelf header p {
		margin: 6px 0 0;
		color: var(--muted);
	}
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	li {
		display: grid;
		grid-template-columns: 72px minmax(0, 1fr);
		gap: 16px;
		align-items: start;
		margin-bottom: 40px;
		max-width: calc(68ch + 112px);
		scroll-margin-top: 16px;
	}
	.cover img {
		display: block;
		width: 100%;
		height: auto;
		border-radius: 2px;
	}
	.cover svg {
		display: block;
		width: 100%;
		fill: none;
		stroke: var(--rule);
	}
	.cover path {
		stroke: var(--muted);
		opacity: 0.6;
	}
	li .open {
		margin-top: 4px;
		font-size: 0.95rem;
	}
	.open a {
		display: inline-block;
		min-height: 28px;
		margin-right: 12px;
	}
	.access {
		color: var(--muted);
		font-size: 0.85rem;
	}
	li p {
		margin: 0;
	}
	h3 {
		margin: 0;
		font-size: 1.55rem;
		line-height: 1.2;
	}
	.by {
		color: #cfe3ea;
	}
	li .about {
		margin-top: 8px;
		color: #d7e3ea;
	}
	li .facts {
		margin-top: 8px;
		color: var(--muted);
		font-size: 0.75rem;
	}
	li .goes {
		margin-top: 2px;
		color: var(--muted);
		font-size: 0.9rem;
	}
	.goes a {
		display: inline-block;
		min-height: 28px;
	}
	.proof {
		max-width: 68ch;
		margin-top: 48px;
		border-top: 1px solid var(--rule);
		padding-top: 16px;
		color: var(--muted);
		font-size: 0.9rem;
	}
	a:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 3px;
	}
	@media (min-width: 600px) {
		li {
			grid-template-columns: 96px minmax(0, 1fr);
		}
	}
	@media (min-width: 960px) {
		.shelf {
			grid-template-columns: 280px minmax(0, 1fr);
			gap: 40px;
		}
		.shelf > header {
			position: sticky;
			top: 16px;
			align-self: start;
		}
	}
	@media (max-width: 959px) {
		.ours a,
		.proof a,
		.goes a,
		.open a {
			padding-block: 12px;
			display: inline-block;
		}
	}
	@media print {
		figure {
			display: none;
		}
	}
</style>
