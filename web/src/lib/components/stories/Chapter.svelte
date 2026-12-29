<script lang="ts">
	import Explainer from '#lib/components/science/Explainer.svelte';
	import { stories } from '#lib/strings/index.ts';
	import BarsExhibit from './BarsExhibit.svelte';
	import LineExhibit from './LineExhibit.svelte';
	import Scorecard from './Scorecard.svelte';
	import TableExhibit from './TableExhibit.svelte';
	import type { ChapterView, Verdict } from './types';

	interface Props {
		chapter: ChapterView;
		// The verdicts of every chapter, in order: the scorecard's rows.
		verdicts: Verdict[];
		onEvidence: (event: MouseEvent, key: string) => void;
	}

	let { chapter, verdicts, onEvidence }: Props = $props();
</script>

<section id={chapter.id}>
	<h2>{chapter.h}</h2>
	{#each chapter.ps as parts, p (p)}
		<p>
			{#each parts as part, k (k)}{#if part.type === 'text'}{part.text}{:else if part.type === 'evidence'}<a
						class="ev"
						id={part.first ? `mark-${part.key}` : undefined}
						href="#ev-{part.key}"
						aria-label={stories.evidence.marker}
						onclick={(event) => onEvidence(event, part.key)}
					></a>{:else if part.href}<a
						class={[
							'chip',
							part.kind === 'species' && 'k-species',
							part.kind === 'place' && 'k-place'
						]}
						href={part.href}>{part.text}</a
					>{:else}{part.text}{/if}{/each}
		</p>
		{#if p === 0 && chapter.note}
			<aside class="s-note"><span class="label">{stories.note}</span> {chapter.note}</aside>
		{/if}
	{/each}
	{#if chapter.verdicts.length}
		<p class="s-verdict">
			<span class="label">{stories.verdict}</span>
			{#each chapter.verdicts as verdict, k (k)}{#if k}{` ${verdict.word}. ${verdict.scope}`}{:else}<b
						>{verdict.word}.</b
					>{` ${verdict.scope}`}{/if}{/each}
		</p>
	{/if}
	{#if chapter.figure}
		<Explainer figure={chapter.figure} />
	{/if}
	{#if chapter.exhibit?.type === 'bars'}
		<BarsExhibit exhibit={chapter.exhibit} />
	{:else if chapter.exhibit?.type === 'line'}
		<LineExhibit exhibit={chapter.exhibit} />
	{:else if chapter.exhibit?.type === 'table'}
		<TableExhibit {...chapter.exhibit} />
	{:else if chapter.exhibit?.type === 'scorecard'}
		<Scorecard title={chapter.exhibit.title} caption={chapter.exhibit.caption} {verdicts} />
	{/if}
</section>

<style>
	.ev {
		position: relative;
	}
	@media (max-width: 899px) {
		.ev::after {
			content: '';
			position: absolute;
			inset: -10px;
		}
	}
</style>
