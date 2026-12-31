<script lang="ts">
	import PageHead from '#lib/components/shell/PageHead.svelte';
	import DataTabs from '#lib/components/watch/DataTabs.svelte';
	import WatchList from '#lib/components/watch/WatchList.svelte';
	import { watch as words } from '#lib/strings/watch.ts';
</script>

<PageHead title={`${words.name} · Bathys`} description={words.line} />

<main class="watch-list" data-reg="3">
	<h1>{words.name}</h1>
	<p>{words.lede}</p>
	<DataTabs here="watch" />
	<WatchList />
</main>

<style>
	main.watch-list {
		--edge: max(var(--gutter), calc((100% - 1160px) / 2));
		max-width: none;
		padding: 24px var(--edge) 48px;
	}
	h1 {
		font-size: clamp(1.9rem, 3vw, 2.4rem);
	}
	p {
		max-inline-size: 52em;
		margin: 6px 0 0;
		color: var(--muted);
	}
</style>
