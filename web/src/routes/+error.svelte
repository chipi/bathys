<script lang="ts">
	import PageHead from '#lib/components/shell/PageHead.svelte';
	import { page } from '$app/state';
	import { pageHref } from '#lib/components/shell/links.ts';
	import { home as words } from '#lib/strings/index.ts';

	const missing = $derived(page.status === 404);
</script>

<PageHead title={`${missing ? words.notFound : words.failed} · ${words.title}`} index={false} />

<main class="stub">
	<h1>{missing ? words.notFound : words.failed}</h1>
	<p>{missing ? words.notFoundLine : words.failedLine}</p>
	<p><a href={pageHref('/', false)}>{words.goHome}</a></p>
</main>
