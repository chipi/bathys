<!-- A drawing beside its label, its size set before the file arrives, so that nothing moves. -->
<script lang="ts">
	import { imageAttrs } from '#lib/pictures.ts';
	import { SIZES } from './layout.ts';
	import type { Drawing } from './types.ts';

	let { drawing }: { drawing: Drawing } = $props();

	const wide = $derived(Math.round(drawing.width * SIZES.wide.scale));
</script>

{#if drawing.src}
	<img
		{...imageAttrs(drawing.src, `(min-width: 760px) ${wide}px, ${drawing.width}px`)}
		src={drawing.src}
		alt={drawing.alt}
		loading="lazy"
		width={drawing.width}
		height={Math.round(drawing.width / drawing.aspect)}
		style:--narrow="{drawing.width}px"
		style:--wide="{wide}px"
		style:aspect-ratio={drawing.aspect}
	/>
{/if}
{#if drawing.note}<em>{drawing.note}</em>{/if}

<style>
	img {
		display: block;
		width: var(--narrow);
		max-width: 100%;
		height: auto;
		margin-top: 5px;
	}
	em {
		display: block;
		font:
			italic 400 11px/1.35 'Source Serif 4',
			Georgia,
			serif;
		margin-top: 2px;
	}
	@media (min-width: 760px) {
		img {
			width: var(--wide);
		}
	}
</style>
