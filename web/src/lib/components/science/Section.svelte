<script lang="ts">
	import { imageAttrs, position } from '#lib/pictures.ts';
	import Todo from '#lib/components/ui/Todo.svelte';
	import { released } from '#lib/components/ui/release.ts';
	import { science as words } from '#lib/strings/index.ts';
	import EchoTimer from './EchoTimer.svelte';
	import LightAtDepth from './LightAtDepth.svelte';
	import Neighbours from './Neighbours.svelte';
	import PressureAtDepth from './PressureAtDepth.svelte';
	import type { SectionView } from './types.ts';

	let { section }: { section: SectionView } = $props();
</script>

<p class="crumb"><a href="/science">{words.name}</a> / {section.name}</p>
<nav class="sci-rail" aria-label={words.rail}>
	{#each section.rail as pill (pill.href)}
		<a href={pill.href} aria-current={pill.current ? 'page' : undefined}>{pill.label}</a>
	{/each}
	<a href="/science/articles">{words.index.link}</a>
</nav>
<header class="ai-head">
	<h1>{section.name}</h1>
	<p class="ai-sub">{section.line}</p>
</header>

<!-- A release prints no note, so without its 101 the box would be a heading over nothing. -->
{#if section.opener || !released()}
	<section class="sci-101" aria-labelledby="o-h">
		<div class="sc-text">
			<h2 id="o-h">
				<span class="sci-badge">{words.badge}</span>
				{words.firstLesson(section.subject)}
			</h2>
			{#if section.opener}
				{#each section.opener as paragraph, k (k)}
					<p>{paragraph}</p>
				{/each}
			{:else}
				<p><Todo note="sectionOpener" /></p>
			{/if}
		</div>
		{#if section.tool}
			<div class="sci-tool">
				{#if section.tool === 'light'}
					<LightAtDepth />
				{:else if section.tool === 'pressure'}
					<PressureAtDepth />
				{:else}
					<EchoTimer />
				{/if}
			</div>
		{/if}
	</section>
{/if}

<section aria-labelledby="a-h">
	<h2 id="a-h" class="sci-h">{words.articles}</h2>
	<p class="stamp">{section.count}</p>
	<ul class="sci-list" role="list">
		{#each section.rows as row, k (k)}
			<li class="sci-row is-{row.href ? 'full' : 'planned'}">
				<!-- A planned title is an anchor with no address: it takes the row's look and is no link. -->
				<a href={row.href}>
					{#if row.thumb}
						<img
							{...imageAttrs(row.thumb, '(max-width: 520px) 64px, 96px')}
							src={row.thumb}
							alt=""
							style:object-position={position(row.focal)}
						/>
					{:else}
						<span class="sci-ph" aria-hidden="true"></span>
					{/if}
					<span class="sci-row-t">
						<b>{row.title}</b>
						{#if row.line}<span>{row.line}</span>{/if}
					</span>
					{#if !row.href}<Todo note="plannedArticle" />{/if}
				</a>
			</li>
		{/each}
	</ul>
</section>

<Neighbours label={words.neighbours} previous={section.previous} next={section.next} />

<style>
	a:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 3px;
	}

	.sci-row a:not([href]):hover {
		border-color: var(--rule);
	}

	@media (max-width: 699px) {
		.sci-rail a {
			min-height: 44px;
			flex: none;
		}
	}
</style>
