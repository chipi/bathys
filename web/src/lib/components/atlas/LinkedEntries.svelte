<script lang="ts">
	import DrawnTag from './DrawnTag.svelte';
	import Shot from './Shot.svelte';
	import type { LinkGroup } from './types.ts';

	let { links }: { links: LinkGroup[] } = $props();
</script>

{#each links as group (group.heading)}
	<h2>{group.heading}</h2>
	{#if group.style === 'cards'}
		<div class="cp-fleet">
			{#each group.items as item (item.key)}
				<a class="cp-asset" href={item.href}>
					<Shot
						frame={item.frame ?? null}
						class="cp-asset-art"
						sizes="(max-width: 599px) 45vw, 160px"
						silent
					/>
					<DrawnTag frame={item.frame ?? null} />
					<b>{item.name}</b>
					<span>{item.sub}</span>
				</a>
			{/each}
		</div>
	{:else}
		<div class="cp-links">
			{#each group.items as item (item.key)}
				<a class={['cp-link', item.kind === 'mission' && 'k-mission']} href={item.href}>
					{item.name}
				</a>
			{/each}
		</div>
	{/if}
{/each}

<style>
	/* The tile sets its own lines in capitals; the drawing's line reads as it does on a card. */
	.cp-asset :global(.stamp) {
		text-transform: none;
	}
</style>
