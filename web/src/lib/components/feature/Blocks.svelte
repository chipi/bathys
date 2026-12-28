<script lang="ts">
	import AnnotatedFigure from './AnnotatedFigure.svelte';
	import Figure from './Figure.svelte';
	import Prose from './Prose.svelte';
	import Quote from './Quote.svelte';
	import ScaleFigure from './ScaleFigure.svelte';
	import SeasonStrip from './SeasonStrip.svelte';
	import Sketch from './Sketch.svelte';
	import type { ArticleView } from './types.ts';

	let { view }: { view: ArticleView } = $props();
</script>

{#each view.blocks as block, i (i)}
	{#if block.type === 'p'}
		<p class={[block.first && 'ft-first']}><Prose of={block.text} /></p>
	{:else if block.type === 'h'}
		<h2><span class="ft-label">{view.place.name}</span>{block.text}</h2>
	{:else if block.type === 'quote'}
		<Quote text={block.text} who={block.who} />
	{:else if block.type === 'fig'}
		<Figure photo={block.photo} caption={block.caption} />
	{:else if block.type === 'afig'}
		<AnnotatedFigure photo={block.photo} caption={block.caption} labels={block.labels} />
	{:else if block.type === 'sketch'}
		<Sketch sketch={block.sketch} colophonHref={view.colophonHref} />
	{:else if block.type === 'scale'}
		<ScaleFigure scale={block.scale} colophonHref={view.colophonHref} />
	{:else if view.season}
		<div class="ft-fig ft-season">
			<SeasonStrip phases={view.season.phases} months={view.season.months} />
		</div>
	{/if}
{/each}
