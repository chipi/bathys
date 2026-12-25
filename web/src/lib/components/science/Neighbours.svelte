<script lang="ts">
	import type { Address } from './types.ts';

	interface Props {
		label: string;
		previous: Address | null;
		next: Address | null;
	}

	let { label, previous, next }: Props = $props();
</script>

<nav class="sci-pn" aria-label={label}>
	{#if previous}<a href={previous.href}>← {previous.label}</a>{:else}<span></span>{/if}
	{#if next}<a href={next.href}>{next.label} →</a>{/if}
</nav>

<style>
	a {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
	}

	a:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 3px;
	}
</style>
