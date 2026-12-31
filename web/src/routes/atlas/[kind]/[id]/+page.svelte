<script lang="ts">
	import PageHead from '#lib/components/shell/PageHead.svelte';
	import { afterNavigate, goto } from '$app/navigation';
	import EntryPanel from '#lib/components/atlas/EntryPanel.svelte';
	import HereToday from '#lib/components/atlas/HereToday.svelte';
	import { catalogueAddress } from '#lib/components/atlas/kinds.ts';
	import { reefs as reefWords } from '#lib/strings/pulse-reefs.ts';
	import { watch as watchWords, watched } from '#lib/strings/watch.ts';
	import Timeline from '#lib/Timeline.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const back = $derived(catalogueAddress(data.entry.kind));

	// What the list behind was left with, for the close link to carry. Read in the browser only.
	let query = $state('');
	afterNavigate(() => {
		query = location.search;
	});

	function close() {
		goto(back + location.search, { replace: true, reset: false });
	}
</script>

<PageHead
	title={`${data.entry.name} · Bathys`}
	description={data.summary}
	type="article"
	image={data.share}
/>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="cat-scrim" onclick={close}></div>

{#snippet lines()}
	{#if data.placeId}<Timeline placeId={data.placeId} authored={data.authored} />{/if}
{/snippet}

{#snippet here()}
	{#if data.placeId}
		<HereToday placeId={data.placeId} level={2} />
		<p class="stamp cp-ref">
			<a href="/data/watch/places-today">{watchWords.onward.one(watched['places-today'].name)}</a>
		</p>
	{/if}
	{#if data.reefHeat}<p class="stamp cp-ref"><a href="/pulse/reefs">{reefWords.onward}</a></p>{/if}
{/snippet}

<!-- The mock-up's rules for a plate and for a place's tiles hang on these classes. -->
<div
	class={[data.entry.kind === 'place' && 'p-places', data.entry.kind === 'species' && 'p-species']}
>
	{#key `${data.entry.kind}/${data.entry.id}`}
		<EntryPanel
			entry={data.entry}
			links={data.links}
			pictures={data.pictures}
			closeHref={back + query}
			onclose={close}
			timeline={data.placeId ? lines : undefined}
			today={data.measured ? here : undefined}
		/>
	{/key}
</div>
