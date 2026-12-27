<script lang="ts">
	import PageHead from '#lib/components/shell/PageHead.svelte';
	import { page } from '$app/state';
	import { getContext } from 'svelte';
	import { pageHref } from '#lib/components/shell/links.ts';
	import { SEARCH, type SearchSwitch } from '#lib/components/shell/search.ts';
	import { contents, home as words, science, shell } from '#lib/strings/index.ts';

	const missing = $derived(page.status === 404);
	// Absent where no layout holds the dialog.
	const search = getContext<SearchSwitch | undefined>(SEARCH);
	const ways = [
		['/globe', shell.nav.globe],
		['/pulse', shell.nav.pulse],
		['/stories', shell.nav.stories],
		['/atlas', shell.nav.atlas],
		['/science', shell.nav.science],
		['/data', shell.nav.data]
	];
</script>

<PageHead title={`${missing ? words.notFound : words.failed} · ${words.title}`} index={false} />

<main class="stub">
	<h1>{missing ? words.notFound : words.failed}</h1>
	<p>{missing ? words.notFoundLine : words.failedLine}</p>
	<p><button type="button" onclick={() => search?.open()}>{shell.search.name}</button></p>
	<nav aria-label={words.ways}>
		<ul>
			{#each ways as [path, name] (path)}
				<li><a href={pageHref(path, false)}>{name}</a></li>
			{/each}
			<li><a href="/science/articles">{science.index.link}</a></li>
			<li><a href="/contents">{contents.link}</a></li>
		</ul>
	</nav>
	<p><a href={pageHref('/', false)}>{words.goHome}</a></p>
</main>

<style>
	button {
		min-height: 44px;
		padding-inline: 20px;
		font: inherit;
		color: var(--btn-ink);
		background: var(--btn-bg);
		border: 0;
		border-radius: 999px;
		cursor: pointer;
	}
	li a {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
	}
	a:focus-visible,
	button:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 3px;
	}
</style>
