<script lang="ts">
	import type { Snippet } from 'svelte';

	// The frame of a diagram drawn by code.
	let {
		name,
		height,
		label,
		caption,
		children
	}: { name: string; height: number; label: string; caption: string; children: Snippet } = $props();
</script>

<figure class="sa-fig cd" data-diagram={name}>
	<!-- Drawn 360 units wide, a phone's column, so that its labels need no scrolling there. -->
	<svg viewBox="0 0 360 {height}" role="img" aria-label={label}>
		{@render children()}
	</svg>
	<figcaption class="stamp">{caption}</figcaption>
</figure>

<style>
	svg {
		max-width: 480px;
		margin-inline: auto;
	}
	.cd :global(.cd-l) {
		font: 600 13px var(--text-font, sans-serif);
		fill: #d7e3ea;
	}
	.cd :global(.cd-ax) {
		font: 13px var(--mono-font);
		fill: var(--muted);
	}
	/* On the narrowest phones the drawing shrinks to 0.8 of its units. */
	@media (max-width: 400px) {
		.cd :global(.cd-l),
		.cd :global(.cd-ax) {
			font-size: 15px;
		}
	}
	.cd :global(.cd-accent) {
		fill: var(--accent);
	}
	.cd :global(.cd-usual) {
		fill: #9db3bf;
	}
	.cd :global(.cd-rule) {
		stroke: rgba(255, 255, 255, 0.36);
	}
	.cd :global(.cd-shade) {
		fill: rgba(255, 122, 89, 0.6);
	}
	.cd :global(.cd-line) {
		fill: none;
		stroke-width: 2;
	}
	.cd :global(.cd-s0) {
		stroke: #ff7a59;
	}
	.cd :global(.cd-s1) {
		stroke: #e8f1f5;
	}
	.cd :global(.cd-s2) {
		stroke: var(--accent);
	}
	.cd :global(.cd-s3) {
		stroke: #9db3bf;
	}
	.cd :global(.cd-dash) {
		stroke-dasharray: 6 4;
	}
</style>
