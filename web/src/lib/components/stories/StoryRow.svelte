<script lang="ts">
	import { imageAttrs, position } from '#lib/pictures.ts';
	import { stories as words } from '#lib/strings/index.ts';
	import ShotCredit from './ShotCredit.svelte';
	import type { Row } from './types.ts';

	let { story }: { story: Row } = $props();
</script>

<article class="row">
	<span class="si-depth" aria-hidden="true"></span>
	{#if story.picture}
		<figure>
			<img
				width="900"
				height="599"
				{...imageAttrs(story.picture.src, '(min-width: 720px) 220px, 100vw')}
				src={story.picture.src}
				alt={story.picture.alt}
				style:object-position={position(story.picture.focal)}
			/>
			<figcaption><ShotCredit picture={story.picture} /></figcaption>
		</figure>
	{/if}
	<div class="text">
		<h3>
			<a href={story.href}>
				<span class="q">{story.question}</span>
				<span class="t">{story.title}</span>
			</a>
		</h3>
		<p class="dek">{story.dek}</p>
		<p class="label">{story.collection}</p>
		{#if story.tally.length}
			<p class="stamp">{story.tally.map((one) => words.tally(one.word, one.count)).join(' · ')}</p>
		{/if}
	</div>
</article>

<style>
	.row {
		position: relative;
		display: grid;
		grid-template-columns: 10px minmax(0, 1fr);
		column-gap: 16px;
		align-content: start;
		padding: 18px 0;
		border-top: 1px solid var(--rule);
	}
	.si-depth {
		grid-column: 1;
		grid-row: 1 / span 2;
	}
	figure {
		grid-column: 2;
		margin: 0 0 12px;
	}
	img {
		width: 100%;
		height: auto;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border-radius: var(--radius-img, 0);
	}
	.text {
		grid-column: 2;
	}
	h3 {
		margin: 0;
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
		max-width: 40ch;
		font-size: 1.5rem;
		line-height: 1.2;
	}
	.t {
		display: block;
		margin-top: 4px;
		font-family: var(--text-font);
		font-size: 0.95rem;
		letter-spacing: 0;
		color: var(--muted);
	}
	a:hover .q {
		color: var(--accent);
	}
	p {
		margin: 8px 0 0;
	}
	.dek {
		max-width: 68ch;
		color: var(--muted);
		font-size: 0.95rem;
	}
	.stamp {
		font-size: 0.75rem;
		color: var(--muted);
	}
	@media (min-width: 720px) {
		.row {
			grid-template-columns: 10px minmax(0, 1fr) 220px;
			column-gap: 22px;
		}
		.si-depth {
			grid-row: 1;
		}
		.text {
			grid-row: 1;
		}
		figure {
			grid-column: 3;
			grid-row: 1;
			margin: 0;
		}
		/* No picture: the text takes the column the picture would have had. */
		.row:not(:has(figure)) .text {
			grid-column: 2 / -1;
		}
	}
</style>
