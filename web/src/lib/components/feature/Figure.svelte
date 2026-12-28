<script lang="ts">
	import { imageAttrs } from '#lib/pictures.ts';
	import { feature } from '#lib/strings/index.ts';
	import CreditLine from './CreditLine.svelte';
	import { ownLabel } from './label.ts';
	import Prose from './Prose.svelte';
	import type { Photo, Prose as ProseText } from './types.ts';

	let { photo, caption }: { photo: Photo; caption: ProseText } = $props();
</script>

<figure class="ft-fig">
	<img
		{...imageAttrs(photo.src, '(min-width: 900px) 860px, 100vw')}
		src={photo.src}
		alt={photo.alt}
	/>
	<figcaption>
		<Prose of={caption} />
		{#if photo.credit}<span class="stamp"><CreditLine credit={photo.credit} /></span>{/if}
		{#if photo.own}<span class="stamp">{ownLabel(caption, feature.illustration)}</span>{/if}
	</figcaption>
</figure>
