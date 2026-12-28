<script lang="ts">
	import type { Prose } from './types.ts';

	let { of }: { of: Prose } = $props();
</script>

{#if typeof of === 'string'}{of}{:else}{#each of as part, i (i)}{#if part.type === 'link' && part.href}<a
				href={part.href}>{part.text}</a
			>{:else}{part.text}{/if}{/each}{/if}
