<script lang="ts">
	import { onMount, tick, untrack, type Snippet } from 'svelte';
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import CatalogueTable from '#lib/components/atlas/CatalogueTable.svelte';
	import DepthView from '#lib/components/atlas/DepthView.svelte';
	import EntryCard from '#lib/components/atlas/EntryCard.svelte';
	import KindTiles from '#lib/components/atlas/KindTiles.svelte';
	import type { CardData } from '#lib/components/atlas/types.ts';
	import { atlas } from '#lib/strings/index.ts';
	import type { LayoutData } from './$types';

	let { data, children }: { data: LayoutData; children: Snippet } = $props();

	const kind = $derived(data.kind);
	const words = $derived(atlas.kinds[kind]);
	const open = $derived(page.params.id);

	// The catalogue's own page carries its cards. An entry reached directly fetches them after load.
	let held = $state.raw<{ kind: string; cards: CardData[] }>();
	const cards = $derived<CardData[]>(page.data.cards ?? (held?.kind === kind ? held.cards : []));

	$effect(() => {
		const carried: CardData[] | undefined = page.data.cards;
		const wanted = kind;
		if (carried) {
			held = { kind: wanted, cards: carried };
		} else if (untrack(() => held?.kind) !== wanted) {
			fetch(`/index/${wanted}.json`)
				.then((answer) => (answer.ok ? answer.json() : undefined))
				.then((found) => {
					if (found && wanted === kind) held = { kind: wanted, cards: found };
				})
				// The entry reads without the catalogue behind it.
				.catch(() => {});
		}
	});

	let filter = $state('all');
	let view = $state<'grid' | 'list' | 'depth'>('grid');
	$effect(() => {
		void kind;
		filter = 'all';
		view = 'grid';
	});

	const shown = $derived(
		filter === 'all' ? cards : cards.filter((card) => card.subkind === filter)
	);
	const tile = $derived(data.tiles.find((t) => t.key === filter) ?? data.tiles[0]);
	const views = $derived(
		(
			[
				['grid', atlas.cards, true],
				['list', atlas.list, kind !== 'place' && kind !== 'species'],
				['depth', atlas.byDepth, kind === 'asset']
			] as const
		).filter(([, , has]) => has)
	);

	let mounted = $state(false);
	onMount(() => {
		mounted = true;
		return () => document.body.classList.remove('cat-open');
	});
	$effect(() => {
		document.body.classList.toggle('cat-open', !!open);
	});

	// The focus goes into the panel when it opens and back to its card when it closes.
	let last: string | undefined;
	afterNavigate(async () => {
		await tick();
		if (open) document.querySelector<HTMLElement>('.cat-panel .cp-close')?.focus();
		else if (last) {
			document.querySelector<HTMLElement>(`[data-id="${last}"]`)?.focus({ preventScroll: true });
		}
		last = open;
	});
</script>

<div
	class={['p-vessels', kind === 'place' && 'p-places', kind === 'species' && 'p-species']}
	inert={mounted && !!open}
>
	<main class="vessels cat" data-reg="1">
		<nav class="crumbs" aria-label={atlas.breadcrumb}>
			<a href="/atlas">{atlas.name}</a> / <span aria-current="page">{words.name}</span>
		</nav>
		<header class="cat-head">
			<!-- The open entry's name is the page's heading. -->
			<svelte:element this={open ? 'h2' : 'h1'} class="title">{words.name}</svelte:element>
			<p>{words.intro}</p>
		</header>

		<KindTiles
			tiles={data.tiles}
			selected={filter}
			label={atlas.kindsLabel}
			onselect={(key) => (filter = key)}
		/>

		<div class="cat-bar">
			<p class="cat-count">
				<b>{tile.count}</b>
				<span>{filter === 'all' ? words.noun : tile.name.toLowerCase()}</span>
			</p>
			{#if views.length > 1}
				<div class="seg" role="group" aria-label={atlas.viewLabel}>
					{#each views as [key, name] (key)}
						<button type="button" aria-pressed={view === key} onclick={() => (view = key)}>
							{name}
						</button>
					{/each}
				</div>
			{/if}
		</div>

		{#if view === 'grid'}
			<div class="cat-grid">
				{#each shown as card (card.id)}
					<EntryCard {card} selected={card.id === open} />
				{/each}
			</div>
		{:else if view === 'list'}
			<CatalogueTable cards={shown} one={words.one} depth={kind === 'asset'} />
		{:else}
			<DepthView cards={shown} />
		{/if}
	</main>
</div>

{@render children()}

<style>
	.title {
		font-size: 2em;
	}
</style>
