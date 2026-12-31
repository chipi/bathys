<script lang="ts">
	import { pageHref } from '#lib/components/shell/links.ts';
	import Chip from '#lib/components/ui/Chip.svelte';
	import { baseCredits } from '#lib/globe/base.ts';
	import { imageAttrs } from '#lib/pictures.ts';
	import { globe, home as words } from '#lib/strings/index.ts';
	import type { Still, Suggestion } from './types.ts';

	// `cited`: the Sources page has its citations, which it has only from a dataset snapshot.
	let {
		suggestions,
		still,
		cited = false
	}: { suggestions: Suggestion[]; still?: Still; cited?: boolean } = $props();

	// The column: 620px beside the words, 420px under them, 260px on a phone.
	const slot = '(max-width: 640px) 260px, (max-width: 959px) 420px, 620px';

	// The picture is of the whole base map with a day's temperature on the sea, so it names the
	// same makers as the Globe, and the day's dataset.
	const credits = $derived([
		...baseCredits(),
		{ text: globe.layers.source, href: cited ? '/data#cite' : '/data' },
		{ text: globe.credits.names.cesium, href: '/data#map-cesium' }
	]);

	// The dialog is the shell's, and its shortcut is the way in that it offers.
	function search() {
		document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }));
	}
</script>

<section class={['h-hero', !(still && pageHref('/globe', false)) && 'alone']} data-reg="1">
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
	{#if still && pageHref('/globe', false)}
		<div class="h-figure">
			<a class="h-globe" href={pageHref('/globe', false)}>
				<img
					src={still.src}
					alt={still.alt ?? words.stillAlt}
					{...imageAttrs(still.src, slot, true)}
				/>
			</a>
			<p class="h-credit credit stamp">
				{globe.credits.render}
				{still.caption}.
				{#each credits as { text, href } (text)}
					<span class={{ full: text === globe.credits.names.eoxFull }}>
						{#if href.startsWith('http')}
							<a {href} rel="noopener external">{text}</a>
						{:else if pageHref('/data', false)}
							<a {href}>{text}</a>
						{:else}
							{text}
						{/if}
					</span>
				{/each}
			</p>
		</div>
	{/if}
</section>

<style>
	/* With no picture held, the words stand alone across the block. */
	.alone {
		grid-template-columns: minmax(0, 1fr);
		align-content: center;
	}

	/* The two columns stand in the same 1240px as the blocks under them. */
	.h-hero:not(.alone) {
		padding-inline: max(var(--gutter), (100% - 1240px) / 2);
	}

	/* Over the halo, which reaches past the picture's box. */
	.h-figure {
		position: relative;
		width: 100%;
		min-width: 0;
	}

	.h-globe {
		display: block;
		border-radius: 50%;
	}

	.h-credit {
		position: relative;
		margin: 8px 0 0;
		font-size: 0.75rem;
		text-align: center;
	}

	/* A box each, so that the line may break between two names and never inside one. */
	.h-credit span {
		display: inline-block;
		white-space: nowrap;
	}

	/* EOX's own words are longer than the picture is wide. */
	.h-credit span.full {
		display: inline;
		white-space: normal;
	}

	.h-credit span:not(:last-child)::after {
		content: '·';
		margin-inline: 0.5em;
	}

	.h-credit a {
		color: inherit;
	}

	.h-credit a:hover {
		color: var(--accent);
	}

	@media (max-width: 959px) {
		.h-figure .h-globe {
			width: min(100%, 420px);
		}
	}

	@media (max-width: 640px) {
		.h-figure .h-globe {
			width: min(64%, 260px);
		}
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
