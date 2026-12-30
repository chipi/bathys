<!-- The views of one craft, as a row of words with a line under the one that is open. -->
<script lang="ts">
	import { lineUpAddress } from '#lib/address.ts';
	import { model as words } from '#lib/strings/model.ts';

	let { links }: { links: { label: string; href: string; open: boolean }[] } = $props();
</script>

{#if links.length}
	<nav class="mv-views" aria-label={words.views.label}>
		{#each links as one (one.href)}
			{#if one.open}<span aria-current="page">{one.label}</span>{:else}<a href={one.href}
					>{one.label}</a
				>{/if}
		{/each}
	</nav>
{/if}
<!-- A building of a site is no craft, and does not stand in their row. -->
{#if links[0]?.label !== words.views.building}
	<p class="mv-all"><a href={lineUpAddress}>{words.lineUp.title}</a></p>
{/if}

<style>
	.mv-views {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 20px;
		margin-block: 0 8px;
	}
	span {
		border-block-end: 2px solid var(--accent);
	}
	.mv-all {
		margin: 0 0 8px;
		font-size: 0.85rem;
	}
	.mv-all a {
		display: inline-flex;
		align-items: center;
		min-block-size: 44px;
	}
</style>
