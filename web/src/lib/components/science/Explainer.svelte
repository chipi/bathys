<script lang="ts">
	import { science as words } from '#lib/strings/index.ts';
	import type { Figure } from './types.ts';

	let { figure }: { figure: Extract<Figure, { type: 'explainer' }> } = $props();

	// Some records end their caption with the credit themselves.
	const credit = $derived(
		figure.src && !figure.caption.includes('Bathys illustration') ? words.notToScale : ''
	);
</script>

<figure class="sa-fig sa-explainer">
	{#if figure.src}
		<div class="sa-ex-wrap">
			<img src={figure.src} alt={figure.alt} loading="lazy" />
			{#each figure.marks as [x, y], k (k)}
				<span class="sa-mk" style="left:{x}%;top:{y}%">{k + 1}</span>
			{/each}
		</div>
	{/if}
	{#if figure.keys.length}
		<ol class="sa-keys">
			{#each figure.keys as [name, text] (name)}
				<li><b>{name}</b> {text}</li>
			{/each}
		</ol>
	{/if}
	<figcaption class="stamp">{figure.caption} {credit}</figcaption>
</figure>
