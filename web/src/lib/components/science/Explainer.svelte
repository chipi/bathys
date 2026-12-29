<script lang="ts">
	import { imageAttrs } from '#lib/pictures.ts';
	import CreditLine from '#lib/components/feature/CreditLine.svelte';
	import { ownLabel } from '#lib/components/feature/label.ts';
	import Todo from '#lib/components/ui/Todo.svelte';
	import { atlas, science as words } from '#lib/strings/index.ts';
	import type { Figure } from './types.ts';

	let { figure }: { figure: Extract<Figure, { type: 'explainer' }> } = $props();
	const uid = $props.id();

	const house = $derived(
		figure.src && figure.own ? ownLabel(figure.caption, words.notToScale) : ''
	);
</script>

{#snippet picture(src: string)}
	<div class="sa-ex-wrap">
		<img id={uid} {...imageAttrs(src, '(min-width: 1000px) 720px, 100vw')} {src} alt={figure.alt} />
		{#each figure.marks as [x, y], k (k)}
			<span class="sa-mk" style="left:{x}%;top:{y}%">{k + 1}</span>
		{/each}
	</div>
{/snippet}

<figure class="sa-fig sa-explainer">
	{#if figure.src && (figure.map || figure.chart)}
		<a
			class="sa-full-map"
			href={figure.src}
			target="_blank"
			rel="noopener external"
			aria-label={atlas.panel.mapFull}
			aria-describedby={uid}
		>
			{@render picture(figure.src)}
			<span>{atlas.panel.mapFull}</span>
		</a>
	{:else if figure.src}
		{@render picture(figure.src)}
	{:else}
		<Todo note="figure" />
	{/if}
	{#if figure.keys.length}
		<ol class="sa-keys">
			{#each figure.keys as [name, text], k (k)}
				<li><b>{name}</b> {text}</li>
			{/each}
		</ol>
	{/if}
	<figcaption class="stamp">
		{figure.caption}
		{#if figure.src && figure.credit}<CreditLine credit={figure.credit} />{:else}{house}{/if}
	</figcaption>
</figure>

<style>
	.sa-full-map {
		display: grid;
		gap: 6px;
		text-decoration: none;
	}
	.sa-full-map span {
		font: 0.72rem var(--mono-font);
	}
	.sa-full-map:hover span {
		text-decoration: underline;
	}
</style>
