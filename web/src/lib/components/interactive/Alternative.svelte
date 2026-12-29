<!-- A figure's content as plain text in order, for whoever reads it without the drawing (UXS-012). -->
<script lang="ts">
	import type { Snippet } from 'svelte';

	let { summary, children }: { summary: string; children: Snippet } = $props();
</script>

<details>
	<summary>{summary}</summary>
	{@render children()}
</details>

<style>
	details {
		margin-top: 18px;
	}
	summary {
		display: flex;
		align-items: center;
		min-height: 44px;
		cursor: pointer;
		font-weight: 600;
	}
	summary:focus-visible {
		outline: 3px solid #1b6fd1;
		outline-offset: 2px;
	}
</style>
