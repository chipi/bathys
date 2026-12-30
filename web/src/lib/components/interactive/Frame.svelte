<!-- What every interactive figure's page holds around its stage (UXS-012). -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import Cite from '#lib/components/ui/Cite.svelte';
	import Todo from '#lib/components/ui/Todo.svelte';
	import { interactive as words, science } from '#lib/strings/index.ts';
	import type { FigureView } from './types.ts';

	interface Props {
		figure: FigureView;
		// A figure that loads data says so; one built from files is ready as it stands.
		state?: 'still' | 'loading' | 'ready' | 'failed';
		children: Snippet;
	}

	let { figure, state = 'ready', children }: Props = $props();
</script>

<article
	class={['ifig-frame', { broad: !!(figure.section || figure.years || figure.map) }]}
	data-state={state}
>
	<header>
		<p class="crumb"><a href="/science">{science.name}</a> / {figure.title}</p>
		<h1>{figure.title}</h1>
		{#each figure.intro as paragraph, k (k)}
			<p class="intro">{paragraph}</p>
		{/each}
	</header>

	{#if state === 'loading'}
		<p role="status">{words.loading}</p>
	{:else if state === 'failed'}
		<p role="alert">{words.failed}</p>
	{/if}
	{@render children()}

	<section class="notes">
		<h2>{words.notes}</h2>
		{#each figure.notes as note, k (k)}
			<p><strong>{note.h}.</strong> {note.text}</p>
		{/each}
	</section>
	<section class="sa-src">
		<!-- Supporting material: there for whoever opens it (UXS-012). -->
		<details>
			<summary>{words.sourcesCount(figure.sources.length)}</summary>
			<ol>
				{#each figure.sources as source (source.url)}
					<li>
						<a href={source.url} target="_blank" rel="noopener noreferrer external"
							>{source.label} ↗</a
						>
					</li>
				{/each}
			</ol>
		</details>
		<p class="stamp">{figure.reviewed ? words.reviewed(figure.reviewed) : words.unreviewed}</p>
		{#if !figure.reviewed}<Todo note="review" />{/if}
	</section>
	<Cite title={figure.title} path={figure.address} date={figure.reviewed} />
</article>

<style>
	.ifig-frame {
		--ifig-control: 44px;
		--ifig-width: 720px;
		max-width: calc(var(--ifig-width) + var(--ifig-control) + 12px);
		margin-inline: auto;
	}
	/* A section stands beside its panel and wants the room. */
	.broad {
		--ifig-width: 1100px;
	}
	header {
		padding-top: 20px;
	}
	.crumb {
		margin: 0 0 8px;
		font-size: 0.9rem;
		color: var(--muted);
	}
	.crumb a {
		display: inline-block;
		padding-block: 12px;
		margin-block: -8px;
	}
	h1 {
		font-size: clamp(2rem, 6vw, 2.8rem);
		margin-bottom: 12px;
	}
	.intro {
		max-width: 62ch;
		font-size: 1.05rem;
	}
	.notes {
		margin-top: 40px;
		font-size: 0.9rem;
		color: var(--muted);
		max-width: 72ch;
	}
	summary {
		display: flex;
		align-items: center;
		min-height: var(--ifig-control);
		cursor: pointer;
		color: var(--muted);
		font-weight: 600;
	}
	summary:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 3px;
	}
	.notes h2 {
		font-size: 1rem;
		margin-bottom: 8px;
		color: var(--ink);
	}
</style>
