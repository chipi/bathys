<script lang="ts">
	import { imageAttrs, position } from '#lib/pictures.ts';
	import { atlas } from '#lib/strings/index.ts';
	import type { VideoLink } from './types.ts';

	// A link and no player: nothing is asked of the video's host, before the press or after it, and the
	// reader is the one who goes there.
	let { video }: { video: VideoLink } = $props();

	const words = atlas.panel;
	const credit = $derived(
		[video.title, video.channel, video.date, video.licence].filter(Boolean).join(' · ')
	);
</script>

<figure>
	<a
		href={video.href}
		target="_blank"
		rel="noopener noreferrer external"
		aria-label={words.watch(video.title, video.channel)}
	>
		{#if video.poster}
			<img
				{...imageAttrs(video.poster.src, '(max-width: 599px) 100vw, 480px')}
				src={video.poster.src}
				alt=""
				style:object-position={position(video.poster.focal)}
			/>
		{/if}
		<span class="cp-play" aria-hidden="true">
			<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"
				><path d="M7 4l13 8-13 8z" /></svg
			>
		</span>
		<span class="words">
			<b>{video.title}</b>
			<span>{[video.channel, video.length].filter(Boolean).join(' · ')}</span>
		</span>
	</a>
	<figcaption class="stamp">{credit}</figcaption>
</figure>

<style>
	figure {
		display: grid;
		gap: 6px;
		margin: 14px 0 0;
	}
	a {
		position: relative;
		display: grid;
		align-content: end;
		min-height: 180px;
		aspect-ratio: 16 / 9;
		border: 1px solid var(--rule);
		border-radius: 12px;
		overflow: hidden;
		background: #0a1a2a;
		color: var(--ink);
		text-decoration: none;
	}
	a:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 3px;
	}
	img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		opacity: 0.4;
	}
	a:hover img {
		opacity: 0.55;
	}
	.words {
		position: relative;
		display: grid;
		gap: 2px;
		padding: 24px 12px 10px;
		background: linear-gradient(transparent, rgba(3, 9, 16, 0.92) 45%);
		font-size: 0.8rem;
		overflow-wrap: anywhere;
	}
	b {
		font-size: 0.95rem;
		line-height: 1.25;
	}
	figcaption {
		overflow-wrap: anywhere;
	}
</style>
