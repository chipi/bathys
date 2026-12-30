<!-- A story in a theme's list: a small picture, its question, its title and one quiet line. -->
<script lang="ts">
	import { imageAttrs, position } from '#lib/pictures.ts';
	import { stories as words } from '#lib/strings/index.ts';
	import StoryCredit from './StoryCredit.svelte';
	import type { Row } from './types.ts';

	let { story }: { story: Row } = $props();
	const quiet = $derived([
		...story.tally.map((one) => words.tally(one.word, one.count)),
		...(story.minutes ? [words.minutes(story.minutes)] : [])
	]);
</script>

<article class={['row', { bare: !story.picture }]}>
	{#if story.picture}
		<figure>
			<img
				width="900"
				height="599"
				{...imageAttrs(story.picture.src, '120px')}
				src={story.picture.src}
				alt={story.picture.alt}
				style:object-position={position(story.picture.focal)}
			/>
		</figure>
	{/if}
	<div class="text">
		<h3>
			<a href={story.href}>
				<span class="q">{story.question}</span>
				<span class="t">{story.title}</span>
			</a>
		</h3>
		{#if quiet.length}<p class="quiet">{quiet.join(' · ')}</p>{/if}
		{#if story.picture}
			<StoryCredit picture={story.picture} />
		{/if}
	</div>
</article>

<style>
	.row {
		position: relative;
		display: grid;
		grid-template-columns: 120px minmax(0, 1fr);
		gap: 18px;
		align-items: start;
		padding: 16px 0;
		border-top: 1px solid var(--rule);
	}
	.row.bare {
		grid-template-columns: minmax(0, 1fr);
	}
	figure {
		margin: 0;
	}
	img {
		width: 120px;
		height: 82px;
		object-fit: cover;
		border-radius: var(--radius-img, 0);
	}
	h3 {
		margin: 0;
		font: 400 1.06rem/1.3 var(--display-font);
		letter-spacing: 0;
	}
	a {
		display: block;
		min-height: 44px;
		color: var(--ink);
		text-decoration: none;
	}
	a::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	.q {
		display: block;
	}
	.t {
		display: block;
		margin-top: 5px;
		font: 0.88rem/1.4 var(--text-font);
		color: var(--muted);
	}
	a:hover .q {
		color: var(--accent);
	}
	.quiet {
		margin: 4px 0 0;
		font-size: 0.75rem;
		color: var(--muted);
	}
	@media (max-width: 599px) {
		.row {
			grid-template-columns: 96px minmax(0, 1fr);
			gap: 14px;
		}
		.row.bare {
			grid-template-columns: minmax(0, 1fr);
		}
		img {
			width: 96px;
			height: 72px;
		}
	}
</style>
