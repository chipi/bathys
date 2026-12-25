<script lang="ts">
	interface Props {
		src: string;
		alt: string;
		width: number;
		height: number;
		// The point of the picture that stays in view when a frame crops it, as fractions of its sides.
		focal?: [number, number];
		class?: string;
	}

	let { src, alt, width, height, focal, class: name }: Props = $props();
</script>

<img
	{src}
	{alt}
	{width}
	{height}
	class={name}
	loading="lazy"
	style:object-position={focal && `${focal[0] * 100}% ${focal[1] * 100}%`}
/>
