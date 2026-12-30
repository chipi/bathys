<!-- The last row of a view of Pulse: the science article and the story that go on from it. -->
<script lang="ts">
	import type { Onward } from '#lib/server/onward.ts';
	import { onward as kinds } from '#lib/strings/pulse-shared.ts';

	let { links }: { links: Onward[] } = $props();
</script>

{#if links.length}
	<p class="onward">
		{#each links as link (link.href)}
			<a href={link.href}>{kinds[link.kind]}: {link.title} →</a>
		{/each}
	</p>
{/if}

<style>
	.onward {
		display: flex;
		flex-wrap: wrap;
		gap: 0 28px;
		margin: 14px 0 0;
		padding-inline: var(--pf-edge);
	}
	a {
		display: inline-flex;
		align-items: center;
		min-block-size: 44px;
	}
</style>
