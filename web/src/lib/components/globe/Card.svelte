<script lang="ts">
	import { imageAttrs } from '#lib/pictures.ts';
	import ShotCredit from '#lib/components/stories/ShotCredit.svelte';
	import { KIND_COLOURS, type Corner, type PlacePoint } from '#lib/globe/labels.ts';
	import { globe } from '#lib/strings/index.ts';

	let {
		point,
		onclose,
		onopen,
		at = null,
		width = $bindable(0),
		height = $bindable(0)
	}: {
		point: PlacePoint;
		onclose: () => void;
		// Opens the entry's panel here; without it the link goes to the entry's page.
		onopen?: (id: string) => void;
		at?: Corner | null;
		width?: number;
		height?: number;
	} = $props();

	let card = $state<HTMLDivElement>();
	let close = $state<HTMLButtonElement>();
	let focused = false;

	function open(e: MouseEvent) {
		// A press meant for a new tab or window stays a link.
		if (!onopen || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
		e.preventDefault();
		onopen(point.id);
	}

	// The top layer: its corner is then the viewport's, whatever holds the globe.
	$effect(() => card?.showPopover());

	$effect(() => {
		if (!at || focused) return;
		focused = true;
		// After the styles that make it visible: a hidden button takes no focus.
		requestAnimationFrame(() => {
			// A panel that just closed over this card gave the focus to its button: leave it there.
			if (!card?.contains(document.activeElement)) close?.focus();
		});
	});
</script>

<div
	class="globe-card"
	role="dialog"
	aria-labelledby="globe-card-name"
	popover="manual"
	bind:this={card}
	bind:offsetWidth={width}
	bind:offsetHeight={height}
	style:--kind={KIND_COLOURS[point.kind]}
	style:left="{at?.left ?? 0}px"
	style:top="{at?.top ?? 0}px"
	style:visibility={at ? 'visible' : 'hidden'}
>
	<button
		type="button"
		class="close"
		aria-label={globe.card.close}
		bind:this={close}
		onclick={onclose}>×</button
	>
	{#if point.picture}
		<img
			{...imageAttrs(point.picture.src, '(max-width: 699px) 100vw, 360px')}
			src={point.picture.src}
			alt={point.picture.alt}
		/>
	{/if}
	<div class={['words', !point.picture && 'bare']}>
		{#if point.picture?.drawn}<ShotCredit picture={{ own: true }} />{/if}
		<p class="kind mono"><i aria-hidden="true"></i>{point.kindName}</p>
		<h2 id="globe-card-name">{point.name}</h2>
		<p class="line">{point.line}</p>
		<a class="btn primary" href={point.href} onclickcapture={open}>{globe.card.open}</a>
	</div>
</div>

<style>
	.globe-card {
		position: fixed;
		inset: auto;
		width: 360px;
		max-height: calc(100dvh - 180px);
		margin: 0;
		padding: 0;
		overflow: auto;
		color: var(--ink);
		background: #071322;
		border: 1px solid var(--rule);
		border-radius: 14px;
	}
	.globe-card img {
		width: 100%;
		height: auto;
		aspect-ratio: 16 / 9;
		object-fit: cover;
		/* The shared rule that rounds the globe's render reaches any picture inside its box. */
		clip-path: none;
	}
	.words {
		display: grid;
		gap: 8px;
		justify-items: start;
		padding: 12px 18px 16px;
	}
	.words.bare {
		padding-block-start: 18px;
		padding-inline-end: 52px;
	}
	.kind {
		display: flex;
		align-items: center;
		gap: 8px;
		margin: 0;
		font-size: 0.7rem;
		font-weight: 600;
		text-transform: uppercase;
		color: var(--kind);
	}
	.kind i {
		width: 10px;
		height: 10px;
		border-radius: 50%;
		background: var(--kind);
	}
	h2 {
		font-size: 1.5rem;
	}
	.line {
		margin: 0;
		font-size: 0.95rem;
		color: #d7e3ea;
	}
	.close {
		position: absolute;
		inset-block-start: 8px;
		inset-inline-end: 8px;
		width: 34px;
		height: 34px;
		font-size: 1.3rem;
		line-height: 1;
		color: var(--ink);
		background: rgba(5, 11, 20, 0.7);
		border: 0;
		border-radius: var(--radius-ctl);
		cursor: pointer;
	}
	@media (max-width: 699px) {
		.globe-card {
			width: calc(100vw - 16px);
			/* Under half the screen, so that a sheet at the top or the foot can always miss its point. */
			max-height: calc(50dvh - 72px);
		}
		.globe-card img {
			aspect-ratio: 21 / 9;
		}
		.close {
			width: 44px;
			height: 44px;
		}
	}
</style>
