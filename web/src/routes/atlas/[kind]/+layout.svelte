<script lang="ts">
	import { lineUpAddress } from '#lib/address.ts';
	import { model as modelWords } from '#lib/strings/model.ts';
	import { onMount, tick, untrack, type Snippet } from 'svelte';
	import { afterNavigate, goto } from '$app/navigation';
	import { page } from '$app/state';
	import CatalogueFilter from '#lib/components/atlas/CatalogueFilter.svelte';
	import AssetSheet from '#lib/components/atlas/AssetSheet.svelte';
	import CatalogueTable from '#lib/components/atlas/CatalogueTable.svelte';
	import DepthView from '#lib/components/atlas/DepthView.svelte';
	import EntryCard from '#lib/components/atlas/EntryCard.svelte';
	import { byTitle, newestFirst } from '#lib/components/atlas/groups.ts';
	import {
		carried as carriedBy,
		filtered,
		matching,
		open as openTo,
		readPicked,
		readView,
		writeAddress,
		type Picked,
		type View
	} from '#lib/components/atlas/filter.ts';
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

	// Missions and assets are searched and filtered, and the address holds what is chosen. It is read
	// in the browser only: a prerendered page has no query.
	const searched = $derived(filtered(kind));
	let picked = $state.raw<Picked>({});
	afterNavigate(() => {
		picked = readPicked(location.search);
		if (searched) view = readView(kind, location.search);
	});

	// Written once the typing pauses: a browser refuses an address that changes too often.
	let writing: ReturnType<typeof setTimeout> | undefined;
	function write() {
		clearTimeout(writing);
		writing = setTimeout(() => {
			const address = writeAddress(location.href, kind, picked, view);
			goto(address, { replace: true, shallow: true, state: page.state });
		}, 250);
	}
	function pick(next: Picked) {
		picked = next;
		write();
	}
	function look(next: View) {
		view = next === 'grid' && searched ? undefined : next;
		if (searched) write();
	}

	let filter = $state('all');
	let view = $state<View>();
	$effect(() => {
		void kind;
		filter = 'all';
		view = undefined;
		// A choice not yet written belongs to the catalogue being left.
		return () => clearTimeout(writing);
	});
	// The searched catalogues open on their cards, the others on a view of their own.
	const showing = $derived(view ?? (searched ? 'grid' : 'first'));
	const chosen = $derived(searched ? (picked.kind ?? 'all') : filter);

	const shown = $derived(
		searched
			? matching(cards, picked)
			: filter === 'all'
				? cards
				: cards.filter((card) => card.subkind === filter)
	);
	// The link of a card carries the choices to the entry's address, and closing its panel brings them back.
	const suffix = $derived(searched ? carriedBy(kind, picked, view) : '');
	// Missions run newest first on their cards, as on the timeline; assets by name.
	const sorted = $derived(
		!searched || showing !== 'grid'
			? shown
			: kind === 'mission'
				? newestFirst(shown)
				: byTitle(shown)
	);
	const listed = $derived(
		suffix ? sorted.map((card) => ({ ...card, href: card.href + suffix })) : sorted
	);

	// A tile offers its kind only while the rest of the choices leave a card of it.
	const tiles = $derived.by(() => {
		if (!searched || !cards.length) return data.tiles;
		const among = openTo(cards, picked, 'kind');
		return data.tiles.flatMap((tile) => {
			const there = tile.key === 'all' ? among : among.filter((card) => card.subkind === tile.key);
			if (tile.key !== chosen && !there.length) return [];
			return {
				...tile,
				count: there.length,
				...(tile.dots && { dots: there.map((card) => card.colour) })
			};
		});
	});
	const tile = $derived(data.tiles.find((t) => t.key === chosen) ?? data.tiles[0]);
	const count = $derived(searched && cards.length ? shown.length : tile.count);
	const views = $derived(
		(
			[
				['grid', atlas.cards, searched],
				['first', atlas.first[kind], true],
				['grid', atlas.cards, !searched],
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
			{#if data.lineUp}<p>
					<a class="cat-lineup" href={lineUpAddress}>{modelWords.lineUp.title}</a>
				</p>{/if}
		</header>

		{#snippet kindTiles()}
			<KindTiles
				{tiles}
				selected={chosen}
				label={atlas.kindsLabel}
				onselect={(key) =>
					searched ? pick({ ...picked, kind: key === 'all' ? undefined : key }) : (filter = key)}
			/>
		{/snippet}

		{#if searched}
			<CatalogueFilter {cards} {picked} noun={words.noun} onpick={pick}>
				{@render kindTiles()}
			</CatalogueFilter>
		{:else}
			{@render kindTiles()}
		{/if}

		<div class="cat-bar">
			<p class="cat-count" role="status">
				<b>{count}</b>
				<span>
					{chosen !== 'all'
						? tile.name.toLowerCase()
						: count === 1
							? words.one.toLowerCase()
							: words.noun}
				</span>
			</p>
			{#if views.length > 1}
				<div class="seg" role="group" aria-label={atlas.viewLabel}>
					{#each views as [key, name] (key)}
						<button type="button" aria-pressed={showing === key} onclick={() => look(key)}>
							{name}
						</button>
					{/each}
				</div>
			{/if}
		</div>

		<div class="cat-view">
			{#if searched && cards.length && !shown.length}
				<div class="cat-none">
					<p>{atlas.filter.none(words.noun)}</p>
					<button type="button" onclick={() => pick({})}>{atlas.filter.clear}</button>
				</div>
			{:else if showing === 'first'}
				<First cards={listed} {open} />
			{:else if showing === 'grid'}
				<div class="cat-grid">
					{#each listed as card (card.id)}
						<EntryCard {card} selected={card.id === open} />
					{/each}
				</div>
			{:else if showing === 'list'}
				<CatalogueTable cards={listed} one={words.one} depth={kind === 'asset'} />
			{:else}
				<DepthView cards={listed} />
			{/if}
		</div>
	</main>
</div>

{@render children()}

<style>
	.title {
		font-size: 2em;
	}
	.cat-none button {
		min-height: 44px;
		padding: 0 16px;
		border: 1px solid var(--accent);
		border-radius: var(--radius-ctl);
		background: transparent;
		color: var(--ink);
		font: inherit;
		cursor: pointer;
	}
	/* On a phone the cards come first: the head is short and the line about the list smaller. */
	@media (max-width: 599px) {
		.cat-head :global(p) {
			font-size: 0.9rem;
		}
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
