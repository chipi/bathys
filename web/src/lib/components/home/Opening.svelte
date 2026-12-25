<script lang="ts">
	import { pageHref } from '#lib/components/shell/links.ts';
	import Chip from '#lib/components/ui/Chip.svelte';
	import { home as words } from '#lib/strings/index.ts';
	import type { Suggestion } from './types.ts';

	let { suggestions }: { suggestions: Suggestion[] } = $props();

	// The dialog is the shell's, and its shortcut is the way in that it offers.
	function search() {
		document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }));
	}
</script>

<section class="h-hero" data-reg="1">
	<div class="h-intro">
		<h1>{words.headline}</h1>
		<p class="h-line">{words.line}</p>
		<div class="h-search" role="search">
			<svg viewBox="0 0 24 24" aria-hidden="true">
				<circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" />
			</svg>
			<button class="field" type="button" aria-haspopup="dialog" onclick={search}>
				<span class="vh">{words.search}</span>
				{words.searchPlaceholder}
			</button>
			{#if pageHref('/globe', false)}
				<a class="btn primary" href={pageHref('/globe', false)}>{words.openGlobe}</a>
			{/if}
		</div>
		<p class="h-try">
			{words.try}
			{#each suggestions as suggestion (suggestion.href)}
				<Chip kind={suggestion.kind} href={suggestion.href} label={suggestion.label} />
			{/each}
		</p>
	</div>
</section>

<style>
	/* No globe stands beside the words until its picture has a record. */
	.h-hero {
		grid-template-columns: minmax(0, 1fr);
		align-content: center;
	}

	.h-intro {
		width: 100%;
	}

	.field {
		flex: 1;
		min-width: 0;
		min-height: 44px;
		padding: 0;
		background: none;
		border: 0;
		color: var(--muted);
		font: inherit;
		text-align: left;
		cursor: text;
	}

	.field:focus-visible {
		outline: none;
	}

	.h-try :global(.chip) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
	}
</style>
