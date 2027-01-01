<script lang="ts">
	import { data as words } from '#lib/strings/index.ts';
	import type { Section } from './types.ts';

	let { sections }: { sections: Section<unknown>[] } = $props();
</script>

<nav class="jumps" aria-label={words.contents}>
	{#each sections as section (section.id)}
		<a href="#{section.id}">{section.name} <span>{section.items.length}</span></a>
	{/each}
</nav>

<style>
	/* A finger takes these at every width. */
	.jumps a {
		min-height: 44px;
	}
</style>
