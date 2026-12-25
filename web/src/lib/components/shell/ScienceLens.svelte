<script lang="ts">
	import { shell } from '#lib/strings/index.ts';

	let { onClose }: { onClose: () => void } = $props();
</script>

<aside class="lens-panel" aria-label={shell.lens.name}>
	<p class="lens-k">
		<svg viewBox="0 0 24 24" aria-hidden="true">
			<circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="3" />
		</svg>
		{shell.lens.name}
		<button type="button" class="lens-x" aria-label={shell.lens.close} onclick={onClose}>×</button>
	</p>
	<p class="lens-d">{shell.lens.unbuilt}</p>
</aside>

<style>
	/* Drawn at 32px; touch needs 44px (UXS-003, accessibility). */
	.lens-x {
		position: relative;
	}

	.lens-x::before {
		content: '';
		position: absolute;
		inset: -6px;
	}
</style>
