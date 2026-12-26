<script lang="ts">
	import { imageAttrs } from '#lib/pictures.ts';
	import CreditLine from '#lib/components/feature/CreditLine.svelte';
	import Todo from '#lib/components/ui/Todo.svelte';
	import { science as words } from '#lib/strings/index.ts';
	import type { Figure } from './types.ts';

	let { figure }: { figure: Extract<Figure, { type: 'explainer' }> } = $props();

	// Some records end their caption with the credit themselves.
	const house = $derived(
		figure.src && !figure.credit && !figure.caption.includes('Bathys illustration')
			? words.notToScale
			: ''
	);
</script>

<figure class="sa-fig sa-explainer">
	{#if figure.src}
		<div class="sa-ex-wrap">
			<img
				{...imageAttrs(figure.src, '(min-width: 1000px) 720px, 100vw')}
				src={figure.src}
				alt={figure.alt}
			/>
			{#each figure.marks as [x, y], k (k)}
				<span class="sa-mk" style="left:{x}%;top:{y}%">{k + 1}</span>
			{/each}
		</div>
	{:else}
		<Todo note="figure" />
	{/if}
	{#if figure.keys.length}
		<ol class="sa-keys">
			{#each figure.keys as [name, text] (name)}
				<li><b>{name}</b> {text}</li>
			{/each}
		</ol>
	{/if}
	<figcaption class="stamp">
		{figure.caption}
		{#if figure.src && figure.credit}<CreditLine credit={figure.credit} />{:else}{house}{/if}
	</figcaption>
</figure>
