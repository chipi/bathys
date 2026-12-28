<!-- A Science page with its tree: beside the text from 960 px, and below that a disclosure that the
page places in its own flow. One of the two is displayed at a width. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { science as words } from '#lib/strings/index.ts';
	import ScienceTree from './ScienceTree.svelte';
	import type { TreeSection } from './types.ts';

	interface Props {
		tree: TreeSection[];
		here: string;
		article?: boolean;
		children: Snippet<[Snippet]>;
	}

	let { tree, here, article = false, children }: Props = $props();

	const landing = $derived(here === '/science');

	// What the closed disclosure says: the section the reader is in and, on an article, its place.
	const stands = $derived.by(() => {
		if (here === '/science/glossary') return words.glossary;
		for (const section of tree) {
			if (section.href === here) return section.name;
			const at = section.articles.findIndex((one) => one.href === here);
			if (at >= 0) return words.tree.position(section.name, at + 1, section.articles.length);
		}
		return null;
	});
</script>

{#snippet contents()}
	<!-- A new page closes it again; on the landing it is open, with every section closed. -->
	{#key here}
		<details class="sci-contents" open={landing}>
			<summary>{words.tree.contents}{stands ? ` · ${stands}` : ''}</summary>
			<ScienceTree {tree} {here} />
		</details>
	{/key}
{/snippet}

<div class="sci-frame">
	<div class="sci-side">
		<a class="skip" href="#science-page">
			{article ? words.tree.skipArticle : words.tree.skipContents}
		</a>
		<ScienceTree {tree} {here} />
	</div>
	<div class="sci-page" id="science-page" tabindex="-1">
		{@render children(contents)}
	</div>
</div>

<style>
	:global(main.atlas.sci:has(.sci-frame)) {
		max-width: 1320px;
	}
	.sci-side {
		display: none;
	}
	.sci-page {
		min-width: 0;
		outline: none;
	}
	.sci-contents {
		margin-block: 12px 20px;
		border: 1px solid var(--rule);
		border-radius: 12px;
		padding-inline: 12px;
	}
	.sci-contents > summary {
		min-height: 44px;
		padding-block: 12px;
		cursor: pointer;
		font-weight: 600;
	}
	.sci-contents > summary:focus-visible,
	.skip:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 3px;
	}

	@media (min-width: 960px) {
		.sci-frame {
			display: grid;
			grid-template-columns: 230px minmax(0, 1fr);
			gap: 32px;
			align-items: start;
		}
		.sci-side {
			display: block;
			position: sticky;
			top: 16px;
			max-height: calc(100vh - 32px);
			overflow-y: auto;
			/* Room for the focus ring, which this scrolling column would cut off. */
			padding: 18px 5px 4px;
			margin-left: -5px;
		}
		.skip {
			position: absolute;
			left: -200vw;
		}
		.skip:focus {
			position: static;
			display: block;
			margin-bottom: 8px;
		}
		.sci-contents {
			display: none;
		}
	}
</style>
