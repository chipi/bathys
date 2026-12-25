<script lang="ts">
	import CreditLine from './CreditLine.svelte';
	import type { Photo } from './types.ts';

	let { photo, caption }: { photo: Photo; caption: string } = $props();
</script>

<figure class="ft-fig">
	<img src={photo.src} alt={photo.alt} loading="lazy" />
	<figcaption>
		{caption}
		{#if photo.credit}<span class="stamp"><CreditLine credit={photo.credit} /></span>{/if}
	</figcaption>
</figure>
