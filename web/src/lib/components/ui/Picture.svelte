<script lang="ts">
	import { imageAttrs } from '#lib/pictures.ts';

	interface Props {
		src: string;
		alt: string;
		width: number;
		height: number;
		// The point of the picture that stays in view when a frame crops it, as fractions of its sides.
		focal?: [number, number];
		class?: string;
		// How wide its place is, as the `sizes` attribute says it.
		sizes?: string;
		priority?: boolean;
	}

	let {
		src,
		alt,
		width,
		height,
		focal,
		class: name,
		sizes = '100vw',
		priority = false
	}: Props = $props();
</script>

<img
	{width}
	{height}
	{...imageAttrs(src, sizes, priority)}
	{src}
	{alt}
	class={name}
	style:object-position={focal && `${focal[0] * 100}% ${focal[1] * 100}%`}
/>
