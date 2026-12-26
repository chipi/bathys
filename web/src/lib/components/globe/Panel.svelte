<!-- An entry's panel of the Atlas, over the Globe: the same component with the same data as on its
     catalogue (UXS-002), and a link to the entry's own page. -->
<script lang="ts">
	import EntryPanel from '#lib/components/atlas/EntryPanel.svelte';
	import HereToday from '#lib/components/atlas/HereToday.svelte';
	import { entryAddress } from '#lib/address.ts';
	import { globe } from '#lib/strings/index.ts';
	import Timeline from '#lib/Timeline.svelte';
	import type { ComponentProps } from 'svelte';
	import type { PageData } from '../../../routes/atlas/[kind]/[id]/$types';

	type Entry = Pick<ComponentProps<typeof EntryPanel>, 'entry' | 'links' | 'pictures'>;
	type Place = Pick<PageData, 'placeId' | 'measured' | 'authored'>;

	let { data, onclose }: { data: Entry & Place; onclose: () => void } = $props();

	const full = $derived(entryAddress('place', data.entry.id));

	// The panel's own close is a link: here it closes the panel and goes nowhere.
	function intercept(e: MouseEvent) {
		if (!(e.target as Element).closest('.cp-close')) return;
		e.preventDefault();
		onclose();
	}
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="cat-scrim" onclick={onclose}></div>

{#snippet lines()}
	{#if data.placeId}<Timeline placeId={data.placeId} authored={data.authored} />{/if}
{/snippet}

{#snippet here()}
	<p class="stamp cp-ref">
		<a href={full} data-sveltekit-replacestate="false">{globe.fullPage}</a>
	</p>
	{#if data.placeId && data.measured}<HereToday placeId={data.placeId} />{/if}
{/snippet}

<div class="p-places" onclickcapture={intercept}>
	{#key data.entry.id}
		<EntryPanel
			entry={data.entry}
			links={data.links}
			pictures={data.pictures}
			closeHref="/globe"
			headingLevel={2}
			{onclose}
			timeline={data.placeId ? lines : undefined}
			today={here}
		/>
	{/key}
</div>
