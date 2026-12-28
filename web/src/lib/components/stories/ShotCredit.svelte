<script lang="ts">
	import CreditLine from '#lib/components/feature/CreditLine.svelte';
	import { atlas } from '#lib/strings/index.ts';
	import type { Shot } from './types.ts';

	let { picture }: { picture: Partial<Pick<Shot, 'credit' | 'own'>> } = $props();
</script>

{#if picture.credit || picture.own}
	<span class="stamp credit">
		{#if picture.credit}
			<CreditLine credit={picture.credit} />
		{:else}
			{atlas.panel.ownCredit}
		{/if}
	</span>
{/if}

<style>
	.credit {
		display: block;
		margin-top: 6px;
		font-size: 0.7rem;
		color: var(--muted);
		overflow-wrap: anywhere;
	}
	/* Above the link that covers the whole item. */
	.credit :global(a) {
		position: relative;
		z-index: 1;
	}
	@media (max-width: 959px) {
		.credit :global(a) {
			display: inline-flex;
			align-items: center;
			min-height: 44px;
		}
	}
</style>
