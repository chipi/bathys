<script lang="ts">
	import { afterNavigate, goto } from '$app/navigation';
	import { page } from '$app/state';
	import { setContext } from 'svelte';
	import { carryLens } from '#lib/lens-address.ts';
	import { privacy } from '#lib/strings/about.ts';
	import { LENS, type LensSwitch } from '#lib/components/shell/lens.ts';
	import { SEARCH, type SearchSwitch } from '#lib/components/shell/search.ts';
	import BottomBar from '#lib/components/shell/BottomBar.svelte';
	import PageHead from '#lib/components/shell/PageHead.svelte';
	import ScienceLens from '#lib/components/shell/ScienceLens.svelte';
	import SearchDialog from '#lib/components/shell/SearchDialog.svelte';
	import SiteFooter from '#lib/components/shell/SiteFooter.svelte';
	import SiteHeader from '#lib/components/shell/SiteHeader.svelte';
	import '../app.css';

	let { children } = $props();

	let lensOn = $state(false);
	let searching = $state(false);
	const path = $derived(page.url.pathname);

	// Read in the browser only: a prerendered page has no query.
	afterNavigate(() => {
		lensOn = new URLSearchParams(location.search).get('lens') === 'on';
	});

	$effect(() => {
		document.documentElement.dataset.lens = lensOn ? 'on' : 'off';
	});

	function withLens(address: string): URL {
		const url = new URL(address);
		if (lensOn) url.searchParams.set('lens', 'on');
		else url.searchParams.delete('lens');
		return url;
	}

	function setLens(on: boolean) {
		lensOn = on;
		carryLens(page.route.id, withLens(location.href), (to) =>
			goto(to, { replace: true, shallow: true, state: page.state })
		);
	}

	setContext<LensSwitch>(LENS, {
		get on() {
			return lensOn;
		},
		toggle: () => setLens(!lensOn)
	});

	setContext<SearchSwitch>(SEARCH, { open: () => (searching = true) });

	// The Lens stays on across every link a reader takes, including those inside a page.
	function keepLens(e: MouseEvent) {
		const link = (e.target as Element).closest('a[href]');
		if (!(link instanceof HTMLAnchorElement) || link.origin !== location.origin) return;
		if (link.getAttribute('href')?.startsWith('#') || link.pathname.startsWith('/api/')) return;
		const next = withLens(link.href);
		if (next.href !== link.href) link.href = next.pathname + next.search + next.hash;
	}
</script>

<svelte:document onclickcapture={keepLens} onauxclickcapture={keepLens} />

<!-- The Privacy page writes its own title and description; the rest of its head comes from here. -->
{#if path === '/privacy'}
	<PageHead tagsOnly title={privacy.title} description={privacy.line} />
{/if}

<SiteHeader {path} {lensOn} onLens={() => setLens(!lensOn)} onSearch={() => (searching = true)} />
{@render children()}
{#if path !== '/globe'}
	<SiteFooter {lensOn} />
{/if}
<BottomBar {path} {lensOn} />
<SearchDialog bind:open={searching} />
{#if lensOn}
	<ScienceLens onClose={() => setLens(false)} />
{/if}
