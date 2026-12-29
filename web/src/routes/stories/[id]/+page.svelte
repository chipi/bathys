<script lang="ts">
	import PageHead from '#lib/components/shell/PageHead.svelte';
	import CreditLine from '#lib/components/feature/CreditLine.svelte';
	import { credited, ownLabel } from '#lib/components/feature/label.ts';
	import { imageAttrs, position } from '#lib/pictures.ts';
	import { tick } from 'svelte';
	import { storyAddress } from '#lib/address.ts';
	import Cite from '#lib/components/ui/Cite.svelte';
	import Chapter from '#lib/components/stories/Chapter.svelte';
	import Evidence from '#lib/components/stories/Evidence.svelte';
	import FigureCard from '#lib/components/interactive/FigureCard.svelte';
	import FollowLinks from '#lib/components/stories/FollowLinks.svelte';
	import Todo from '#lib/components/ui/Todo.svelte';
	import { feature, stories as words } from '#lib/strings/index.ts';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	const story = $derived(data.story);

	let open = $state<string | null>(null);
	let marker: HTMLElement | undefined;

	async function show(event: MouseEvent, key: string) {
		event.preventDefault();
		marker = event.currentTarget as HTMLElement;
		open = key;
		await tick();
		document.querySelector<HTMLElement>(`#ev-${key} .drawer-close`)?.focus({ preventScroll: true });
	}

	function close() {
		open = null;
		marker?.focus({ preventScroll: true });
	}
</script>

<PageHead
	title={`${story.title} · Bathys`}
	description={story.dek}
	type="article"
	image={data.share}
	published={data.published}
/>

<main class="story" data-reg="2">
	<header class="s-open">
		{#if story.picture?.src}
			<figure class="s-open-fig">
				<img
					width="900"
					height="599"
					{...imageAttrs(
						story.picture.src,
						'(min-width: 960px) 300px, (max-width: 420px) 100vw, 420px',
						true
					)}
					src={story.picture.src}
					alt={story.picture.alt}
					style:object-position={position(story.picture.focal)}
				/>
				<figcaption>
					{story.picture.caption + ' '}{#if story.picture.own}{ownLabel(
							story.picture.caption,
							feature.illustration
						)}{/if}{#if story.picture.credit && !credited(story.picture.caption, story.picture.credit)}<CreditLine
							credit={story.picture.credit}
						/>{:else if story.picture.page}· <a href={story.picture.page}
							>{story.picture.page.replace(/^https?:\/\//, '')}</a
						>{/if}
				</figcaption>
			</figure>
		{:else if !story.picture}
			<p><Todo note="storyOpening" /></p>
		{/if}
		<div class="s-open-t">
			<p class="label s-meta">{words.story} · {story.collection}</p>
			<h1>{story.title}</h1>
			<p class="s-dek">{story.dek}</p>
			<p class="stamp">
				{words.chapters(story.chapters)} · {words.sourceCount(story.sources)} · {words.date(
					story.published
				)}{story.reviewedOn ? '' : ` · ${words.draft}`}
			</p>
			{#if !story.reviewedOn}<Todo note="review" />{/if}
		</div>
	</header>
	<nav class="s-chapters" aria-label={words.chapterNav}>
		<ol>
			{#each data.chapters as chapter, k (chapter.id)}
				<li>
					<a href="#{chapter.id}" aria-current={k ? undefined : 'true'}>{chapter.h}</a>
				</li>
			{/each}
		</ol>
	</nav>
	<article class="s-body">
		<p class="s-question"><span class="label">{words.question}</span> {story.question}</p>
		{#key story.id}
			{#each data.chapters as chapter (chapter.id)}
				<Chapter {chapter} verdicts={data.verdicts} onEvidence={show} />
			{/each}
		{/key}
		{#if data.figure}<FigureCard card={data.figure} />{/if}
		<footer class="s-end">
			<FollowLinks follow={data.follow} />
			<section>
				<h3 class="label">{words.sources}</h3>
				<ol class="s-sources">
					{#each data.sources as source (source.id)}
						<li><a href={source.url} target="_blank" rel="noopener">{source.label}</a></li>
					{/each}
				</ol>
			</section>
			<p class="stamp">{words.drafted(story.reviewedOn)}</p>
			<Cite
				title={story.title}
				path={storyAddress(story.id)}
				date={story.reviewedOn && words.date(story.reviewedOn)}
			/>
		</footer>
	</article>
</main>

{#key story.id}
	<Evidence notes={data.notes} {open} onClose={close} />
{/key}

<style>
	/* The chapter names meet the touch target on a phone, taller than the mock-up draws them. */
	@media (max-width: 899px) {
		.s-chapters a {
			min-height: 44px;
		}
	}
	.s-sources {
		overflow-wrap: anywhere;
	}
</style>
