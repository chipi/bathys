<script lang="ts">
	import { imageAttrs } from '#lib/pictures.ts';
	import { feature } from '#lib/strings/index.ts';
	import CreditLine from './CreditLine.svelte';
	import { ownLabel } from './label.ts';
	import Prose from './Prose.svelte';
	import type { Photo, Prose as ProseText } from './types.ts';

	interface Props {
		photo: Photo;
		caption: ProseText;
		labels: [number, number, string, ProseText, 'l' | 'r'][];
	}

	let { photo, caption, labels }: Props = $props();

	const ends = $derived(
		labels.map(([x, y, title, text, side]) => ({
			x,
			y,
			title,
			text,
			side,
			to: side === 'l' ? x - 14 : x + 14
		}))
	);
</script>

<figure class="ft-fig ft-wide ft-afig">
	<div class="af">
		<img
			{...imageAttrs(photo.src, '(min-width: 1200px) 1160px, 100vw')}
			src={photo.src}
			alt={photo.alt}
		/>
		<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
			{#each ends as label, i (i)}
				<line
					x1={label.x}
					y1={label.y}
					x2={label.to}
					y2={label.y - 8}
					vector-effect="non-scaling-stroke"
				/>
				<circle cx={label.x} cy={label.y} r="0.7" />
			{/each}
		</svg>
		{#each ends as label, i (i)}
			<div class="an an-{label.side}" style="--to: {label.to}%; top: {label.y - 8}%">
				<b>{label.title}</b><Prose of={label.text} />
			</div>
		{/each}
	</div>
	<figcaption>
		<Prose of={caption} />
		{#if photo.credit}<span class="stamp"><CreditLine credit={photo.credit} /></span>{/if}
		{#if photo.own}<span class="stamp">{ownLabel(caption, feature.illustration)}</span>{/if}
	</figcaption>
</figure>
