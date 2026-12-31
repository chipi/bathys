<!-- The two pages under Data: what we watch, and whose measurements it rests on. -->
<script lang="ts">
	import { watch as words } from '#lib/strings/watch.ts';

	let { here }: { here: 'watch' | 'sources' } = $props();
</script>

<nav class="data-tabs" aria-label={words.tabs}>
	<a href="/data/watch" aria-current={here === 'watch' ? 'page' : undefined}>{words.name}</a>
	<a href="/data" aria-current={here === 'sources' ? 'page' : undefined}>{words.sources}</a>
</nav>

<style>
	.data-tabs {
		display: flex;
		flex-wrap: wrap;
		column-gap: 24px;
		margin-block: 6px;
	}
	a {
		display: inline-flex;
		align-items: center;
		min-block-size: 44px;
		border-block-end: 2px solid transparent;
		color: var(--muted);
		text-decoration: none;
	}
	a[aria-current] {
		border-block-end-color: var(--accent);
		color: var(--ink);
	}
</style>
