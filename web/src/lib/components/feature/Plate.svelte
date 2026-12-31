<script lang="ts">
	import Latin from '#lib/components/model/Latin.svelte';
	import { markLatin } from '#lib/latin.ts';
	import { imageAttrs } from '#lib/pictures.ts';
	import { feature } from '#lib/strings/index.ts';
	import Made from './Made.svelte';
	import type { Plate } from './types.ts';

	interface Props {
		plate: Plate;
		colophonHref: string | null;
		priority?: boolean;
	}

	let { plate, colophonHref, priority = false }: Props = $props();
</script>

<figure class="ft-fig ft-margin ft-plate">
	<img
		{...imageAttrs(plate.src, '(min-width: 1000px) 400px, 100vw', priority)}
		src={plate.src}
		alt={feature.plateAlt(plate.name)}
		style:aspect-ratio={plate.aspect}
	/>
	<figcaption>
		<span class="pl-name">{plate.name}</span>
		{#if plate.sci}<Latin text={markLatin(plate.sci)} />{/if}
		{#if plate.look}<span class="pl-look">{plate.look}</span>{/if}
		<span class="stamp">
			{feature.checkedAgainst(plate.reference)}
			<Made href={colophonHref} words={feature.howMade} />
		</span>
	</figcaption>
</figure>
