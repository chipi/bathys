<script lang="ts">
	import { imageAttrs } from '#lib/pictures.ts';
	import { feature } from '#lib/strings/index.ts';
	import Made from './Made.svelte';
	import type { Sketch } from './types.ts';

	let { sketch, colophonHref }: { sketch: Sketch; colophonHref: string | null } = $props();

	const alt = $derived(
		[...sketch.placed, ...sketch.listed].map((l) => `${l.title}: ${l.text}`).join('. ')
	);
</script>

<figure class="ft-fig ft-wide ft-gsketch">
	<div class="gs">
		<img
			{...imageAttrs(sketch.src, '(min-width: 1200px) 1160px, 100vw')}
			src={sketch.src}
			{alt}
			style:aspect-ratio={sketch.aspect}
		/>
		{#each sketch.placed as label, i (i)}
			<div class="gs-l" style:grid-column={sketch.placed.length === 1 ? '1 / -1' : undefined}>
				<b>{label.title}</b>{label.text}
			</div>
		{/each}
	</div>
	{#if sketch.listed.length}
		<ul class="listed">
			{#each sketch.listed as label, i (i)}
				<li><b>{label.title}</b> {label.text}</li>
			{/each}
		</ul>
	{/if}
	<figcaption>
		{sketch.note}
		<span class="stamp">
			{feature.checkedAgainst(sketch.reference)}
			<Made href={colophonHref} words={feature.howMade} />
		</span>
	</figcaption>
</figure>

<style>
	.listed {
		margin: 0;
		padding-left: 20px;
		font-size: 0.95rem;
	}
</style>
