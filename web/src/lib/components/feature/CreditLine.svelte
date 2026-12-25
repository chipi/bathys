<script lang="ts">
	import type { Credit } from './types.ts';

	let { credit }: { credit: Credit } = $props();
</script>

{credit.author} · {credit.licence}
{#if credit.href}
	· <a href={credit.href} target="_blank" rel="noopener noreferrer external">{credit.from} ↗</a>
{/if}
