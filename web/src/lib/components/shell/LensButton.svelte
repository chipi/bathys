<!-- The Science Lens's switch: in the top bar and in the head of an entry's panel (UXS-003). -->
<script lang="ts">
	import { shell } from '#lib/strings/index.ts';

	let { lensOn, onLens }: { lensOn: boolean; onLens: () => void } = $props();
</script>

<button
	class="lens-btn"
	type="button"
	aria-pressed={lensOn}
	aria-label={shell.lens.buttonLabel}
	onclick={onLens}
>
	<svg viewBox="0 0 24 24" aria-hidden="true">
		<circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="3" />
		<path d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3" />
	</svg>
	<span class="lens-hint">{shell.lens.button}</span>
</button>
