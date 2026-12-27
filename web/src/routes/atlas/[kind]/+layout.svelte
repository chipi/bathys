<script lang="ts">
	import { onMount, tick, untrack, type Snippet } from 'svelte';
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import AssetSheet from '#lib/components/atlas/AssetSheet.svelte';
	import CatalogueTable from '#lib/components/atlas/CatalogueTable.svelte';
	import DepthView from '#lib/components/atlas/DepthView.svelte';
	import EntryCard from '#lib/components/atlas/EntryCard.svelte';
	import KindTiles from '#lib/components/atlas/KindTiles.svelte';
	import MissionTimeline from '#lib/components/atlas/MissionTimeline.svelte';
	import OrgRegister from '#lib/components/atlas/OrgRegister.svelte';
	import PlaceRegions from '#lib/components/atlas/PlaceRegions.svelte';
	import SpeciesPlates from '#lib/components/atlas/SpeciesPlates.svelte';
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

	// An entry reached directly opens over a list nobody sees yet: the list keeps its markup and asks
	// for no picture until the panel closes or, where the list shows beside it, the panel's picture is in.
	let holding = $state(untrack(() => !!page.params.id));
	$effect(() => {
		if (!holding) return;
		const release = () => {
			holding = false;
		};
		if (!open) return release();
		// The panel is the whole screen at this width (UXS-002, Panel).
		if (matchMedia('(max-width: 599px)').matches) return;
		const hero = document.querySelector<HTMLImageElement>('.cat-panel .cp-fig img');
		if (!hero || hero.complete) return release();
		hero.addEventListener('load', release);
		hero.addEventListener('error', release);
		return () => {
			hero.removeEventListener('load', release);
			hero.removeEventListener('error', release);
		};
	});

	$effect(() => {
		const carried: CardData[] | undefined = page.data.cards;
		const wanted = kind;
		if (carried) {
			held = { kind: wanted, cards: carried };
		} else if (untrack(() => held?.kind) !== wanted) {
			holding = untrack(() => !!open);
			fetch(`/index/${wanted}.json`)
				.then((answer) => (answer.ok ? answer.json() : undefined))
				.then((found) => {
					if (found && wanted === kind) held = { kind: wanted, cards: found };
				})
				// The entry reads without the catalogue behind it.
				.catch(() => {});
		}
	});

	const FIRST = {
		place: PlaceRegions,
		species: SpeciesPlates,
		asset: AssetSheet,
		mission: MissionTimeline,
		organization: OrgRegister
	};
	const First = $derived(FIRST[kind]);

	let filter = $state('all');
	let view = $state<'first' | 'grid' | 'list' | 'depth'>('first');
	$effect(() => {
		void kind;
		filter = 'all';
		view = 'first';
	});

	const shown = $derived(
		filter === 'all' ? cards : cards.filter((card) => card.subkind === filter)
	);
	const tile = $derived(data.tiles.find((t) => t.key === filter) ?? data.tiles[0]);
	const views = $derived(
		(
			[
				['first', atlas.first[kind], true],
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
		// The Lens's switch changes the address and not the entry: the focus stays where it is.
		if (open) {
			if (open !== last) document.querySelector<HTMLElement>('.cat-panel .cp-close')?.focus();
		} else if (last) {
			document.querySelector<HTMLElement>(`[data-id="${last}"]`)?.focus({ preventScroll: true });
		}
		last = open;
	});
</script>

<div
	class={[
		'p-vessels',
		kind === 'place' && 'p-places',
		kind === 'species' && 'p-species',
		holding && 'cat-hold',
		open && !cards.length && 'cat-waiting'
	]}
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

		<div class="cat-view">
			{#if view === 'first'}
				<First cards={shown} {open} />
			{:else if view === 'grid'}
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
		</div>
	</main>
</div>

{@render children()}

<style>
	.title {
		font-size: 2em;
	}
	/* With scripts off nothing would release a picture or fill the room. */
	@media (scripting: enabled) {
		/* A lazy picture moved out of sight is not asked for; its box stays, so nothing moves. */
		.cat-hold :global(:is(.cat-tiles, .cat-view) img) {
			transform: translateY(-100000px);
		}
		/* The cards arrive below the screen, not over the footer. */
		.cat-waiting .cat-view {
			min-block-size: 100vh;
		}
	}
</style>
