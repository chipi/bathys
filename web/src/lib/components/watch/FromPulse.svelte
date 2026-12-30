<!-- The one quiet line by which a view of Pulse leads to the pages of its numbers. -->
<script lang="ts">
	import { watch as words, watched } from '#lib/strings/watch.ts';
	import type { WatchId } from '#lib/watch/types.ts';

	let { ids }: { ids: WatchId[] } = $props();
</script>

<p>
	<span>{words.fromPulse(ids.length > 1)}</span>
	{#each ids as id (id)}
		<a href="/data/watch/{id}">{watched[id].name}</a>
	{/each}
</p>

<style>
	p {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0 18px;
		margin: 14px 0 0;
		padding-inline: var(--pf-edge);
		color: var(--muted);
		font-size: 0.86rem;
	}
	a {
		display: inline-flex;
		align-items: center;
		min-block-size: 44px;
	}
</style>
