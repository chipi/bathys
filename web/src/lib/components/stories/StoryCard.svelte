<!-- A story on the front page, led by its question: large or small with the words on its picture, or a
tall picture with the words under it. -->
<script lang="ts">
	import { imageAttrs, position } from '#lib/pictures.ts';
	import { stories as words } from '#lib/strings/index.ts';
	import StoryCredit from './StoryCredit.svelte';
	import type { Row } from './types.ts';

	interface Props {
		story: Row;
		shape: 'lead' | 'side' | 'tall' | 'wide';
	}

	let { story, shape }: Props = $props();
	// The frame's width where it is drawn, and its shape: a picture wider than the frame is cropped, so
	// it is asked for by the height it fills.
	const frames = {
		lead: { ratio: 1.6, wide: 730, mid: 62, narrow: 100 },
		side: { ratio: 1.8, wide: 420, mid: 36, narrow: 100 },
		tall: { ratio: 0.8, wide: 280, mid: 24, narrow: 50 },
		wide: { ratio: 1.15, wide: 380, mid: 32, narrow: 80 }
	};
	const slot = $derived.by(() => {
		const { ratio, wide, mid, narrow } = frames[shape];
		const found = story.picture && imageAttrs(story.picture.src, '');
		const crop =
			found?.width && found.height ? Math.max(1, +found.width / +found.height / ratio) : 1;
		const [px, vw, small] = [wide, mid, narrow].map((size) => Math.round(size * crop));
		// A dense phone stops at the 960 copy: sharp at that size, at a third of the next one's weight.
		const dense = '(max-width: 599px) and (min-resolution: 2.5dppx) 320px';
		return `${dense}, (min-width: 1240px) ${px}px, (min-width: 900px) ${vw}vw, ${small}vw`;
	});
	const over = $derived(shape !== 'tall');
	const quiet = $derived(
		shape === 'lead'
			? [
					...story.tally.map((one) => words.tally(one.word, one.count)),
					...(story.minutes ? [words.minutes(story.minutes)] : [])
				].join(' · ')
			: ''
	);
</script>

<article class={['card', shape, { over, bare: !story.picture }]}>
	<div class="frame">
		{#if story.picture}
			<img
				width="1600"
				height="900"
				{...imageAttrs(story.picture.src, slot, shape === 'lead')}
				src={story.picture.src}
				alt={story.picture.alt}
				style:object-position={position(story.picture.focal)}
			/>
		{/if}
		{#if over}
			<div class="words">
				<p class="theme">{story.collection}</p>
				<svelte:element this={shape === 'wide' ? 'h3' : 'h2'}>
					<a href={story.href}>{story.question}</a>
				</svelte:element>
				{#if quiet}<p class="quiet">{quiet}</p>{/if}
			</div>
		{/if}
	</div>
	{#if !over}
		<h3><a href={story.href}>{story.question}</a></h3>
		<p class="title">{story.title}</p>
	{/if}
	{#if story.picture}
		<StoryCredit picture={story.picture} />
	{/if}
</article>

<style>
	.card {
		position: relative;
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.frame {
		position: relative;
		overflow: hidden;
		border-radius: var(--radius-img, 0);
		background: var(--panel, #0a1a28);
	}
	img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	/* The words sit on their own dark ground, however long the question and whatever the picture. */
	.over .frame {
		flex: 1;
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
	}
	.over img {
		position: absolute;
		inset: 0;
	}
	.words {
		position: relative;
		padding: 64px 20px 18px;
		background: linear-gradient(
			to top,
			rgb(3 10 18 / 0.93),
			rgb(3 10 18 / 0.8) calc(100% - 64px),
			transparent
		);
	}
	.lead .words {
		padding: 64px 28px 24px;
	}
	.lead .frame {
		min-height: 460px;
	}
	.side .frame {
		min-height: 230px;
	}
	.wide .frame {
		min-height: 330px;
	}
	.tall .frame {
		aspect-ratio: 4 / 5;
		margin-bottom: 12px;
	}
	.tall img {
		position: absolute;
		inset: 0;
	}
	h2,
	h3 {
		margin: 0;
		font: 400 1.22rem/1.25 var(--display-font);
		letter-spacing: 0;
		overflow-wrap: break-word;
	}
	.tall h3 {
		font-size: 1.08rem;
		line-height: 1.3;
	}
	.lead h2 {
		max-width: 26ch;
		font-size: clamp(1.5rem, 2.6vw, 2.1rem);
		font-weight: 300;
		line-height: 1.15;
	}
	a {
		display: block;
		min-height: 44px;
		color: var(--ink);
		text-decoration: none;
	}
	/* One link over the whole card; a credit's own link lies above it. */
	a::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	a:hover {
		color: var(--accent);
	}
	a:focus-visible {
		outline: none;
	}
	a:focus-visible::after {
		outline: 2px solid var(--accent);
		outline-offset: -2px;
		border-radius: var(--radius-img, 0);
	}
	p {
		margin: 0;
	}
	.theme {
		margin-bottom: 6px;
		font-size: 0.85rem;
		color: #c4d5dc;
	}
	.quiet {
		margin-top: 8px;
		font-size: 0.8rem;
		color: #c4d5dc;
	}
	.title {
		margin-top: 7px;
		font-size: 0.88rem;
		color: var(--muted);
	}
	@media (max-width: 599px) {
		.lead .frame {
			min-height: 420px;
		}
		.words,
		.lead .words {
			padding: 56px 16px 16px;
		}
	}
</style>
