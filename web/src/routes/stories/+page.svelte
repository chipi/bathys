<script lang="ts">
	import PageHead from '#lib/components/shell/PageHead.svelte';
	import StoryCard from '#lib/components/stories/StoryCard.svelte';
	import StoryRow from '#lib/components/stories/StoryRow.svelte';
	import { stories as words } from '#lib/strings/index.ts';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<PageHead title={words.title} description={words.line} />

<main class="front" data-reg="2">
	<header>
		<h1>{words.heading(data.count)}</h1>
		<p>{words.line}</p>
		<p class="counts">{words.counts}</p>
	</header>

	{#if data.lead}
		<div class={['top', { alone: !data.beside.length, one: data.beside.length === 1 }]}>
			<StoryCard story={data.lead} shape="lead" />
			{#each data.beside as story (story.href)}
				<StoryCard {story} shape="side" />
			{/each}
		</div>
	{/if}

	{#each data.rows as row (row.id)}
		<section aria-labelledby="row-{row.id}">
			<h2 id="row-{row.id}">{row.title}</h2>
			<div class={row.shape}>
				{#each row.stories as story (story.href)}
					{#if row.shape === 'list'}
						<StoryRow {story} />
					{:else}
						<StoryCard {story} shape={row.shape} />
					{/if}
				{/each}
			</div>
		</section>
	{/each}

	{#if data.total}
		<p class="all"><a href="/atlas/articles">{words.allFeatures(data.total)}</a></p>
	{/if}
</main>

<style>
	.front {
		max-width: calc(1160px + 2 * var(--gutter));
		margin-inline: auto;
		padding: 0 var(--gutter) 56px;
	}
	header {
		padding: 38px 0 26px;
	}
	h1 {
		margin: 0;
		font: 300 clamp(2.3rem, 5vw, 3.6rem) / 1.1 var(--display-font);
		letter-spacing: -0.015em;
	}
	header p {
		margin: 10px 0 0;
		max-width: 64ch;
		font-size: 1.08rem;
		color: var(--muted);
	}
	header .counts {
		margin-top: 8px;
		font-size: 0.82rem;
	}
	.top {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 14px;
	}
	section h2 {
		margin: 46px 0 16px;
		font: 300 1.8rem/1.2 var(--display-font);
		letter-spacing: -0.015em;
	}
	.tall {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		align-items: start;
		gap: 24px 12px;
	}
	/* On a phone the dark cards stand in one row that is drawn sideways. */
	.wide {
		display: grid;
		grid-auto-flow: column;
		grid-auto-columns: 82%;
		align-items: stretch;
		gap: 12px;
		overflow-x: auto;
		scroll-snap-type: x mandatory;
		padding-bottom: 6px;
	}
	.wide > :global(*) {
		scroll-snap-align: start;
	}
	.list {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: 40px;
	}
	.all {
		margin: 40px 0 0;
	}
	.all a {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		color: var(--link);
		text-decoration: none;
	}
	.all a:hover,
	.all a:focus-visible {
		text-decoration: underline;
	}
	@media (min-width: 900px) {
		.top {
			grid-template-columns: minmax(0, 1.75fr) minmax(0, 1fr);
		}
		.top > :global(:first-child) {
			grid-row: span 2;
		}
		.top.one > :global(:last-child) {
			grid-row: span 2;
		}
		.top.alone {
			grid-template-columns: minmax(0, 1fr);
		}
		.tall {
			grid-template-columns: repeat(4, minmax(0, 1fr));
			gap: 28px 14px;
		}
		.wide {
			grid-auto-flow: row;
			grid-template-columns: repeat(3, minmax(0, 1fr));
			overflow: visible;
		}
		.list {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
</style>
