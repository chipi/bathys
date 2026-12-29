<script lang="ts">
	import { imageAttrs } from '#lib/pictures.ts';
	import { ICONS } from './icons.ts';
	import type { Frame } from './types.ts';

	interface Props {
		frame: Frame;
		class?: string;
		colour?: string;
		// A decorative copy beside its own name.
		silent?: boolean;
		// The `sizes` of its place.
		sizes: string;
		priority?: boolean;
		// Where the picture is looked at, not passed by in a list: it says what it shows.
		described?: boolean;
	}

	let {
		frame,
		class: name,
		colour,
		silent = false,
		sizes,
		priority = false,
		described = false
	}: Props = $props();
</script>

{#if frame?.type === 'picture'}
	<img
		class={name}
		{...imageAttrs(frame.src, sizes, priority)}
		src={frame.src}
		alt={silent ? '' : (described && frame.description) || frame.alt}
		style:object-position={frame.focal &&
			`${Math.round(frame.focal[0] * 100)}% ${Math.round(frame.focal[1] * 100)}%`}
	/>
{:else if frame?.type === 'art'}
	<span
		class={name?.startsWith('cp-asset') ? name : ['cat-art', name]}
		style:--org={colour}
		role={silent ? undefined : 'img'}
		aria-label={silent ? undefined : frame.alt}
		aria-hidden={silent ? true : undefined}
	>
		<svg
			viewBox="0 0 48 48"
			aria-hidden="true"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linejoin="round"
		>
			<path d={ICONS[frame.icon]} />
		</svg>
	</span>
{/if}
