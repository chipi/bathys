<script lang="ts">
	import { feature } from '#lib/strings/index.ts';
	import Made from './Made.svelte';
	import type { Plate } from './types.ts';

	let { plate, colophonHref }: { plate: Plate; colophonHref: string | null } = $props();
</script>

<figure class="ft-fig ft-margin ft-plate">
	<img
		src={plate.src}
		alt={feature.plateAlt(plate.name)}
		loading="lazy"
		style:aspect-ratio={plate.aspect}
	/>
	<figcaption>
		<span class="pl-name">{plate.name}</span>
		{#if plate.sci}<i>{plate.sci}</i>{/if}
		{#if plate.look}<span class="pl-look">{plate.look}</span>{/if}
		<span class="stamp">
			{feature.checkedAgainst(plate.reference)}
			<Made href={colophonHref} words={feature.howMade} />
		</span>
	</figcaption>
</figure>
