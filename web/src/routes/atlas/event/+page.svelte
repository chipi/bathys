<script lang="ts">
	import PageHead from '#lib/components/shell/PageHead.svelte';
	import { onMount } from 'svelte';
	import { oceanEvent, type Baseline, type OceanEvent } from '#lib/api.ts';
	import { counterpartAddress, namedBaseline } from '#lib/components/atlas/event-baseline.ts';
	import EventView from '#lib/components/atlas/EventView.svelte';

	let { data } = $props();

	let id = '';
	let chosen = $state<Baseline | null>(null);
	let event = $state<OceanEvent | null>(null);
	let status = $state<'loading' | 'shown' | 'missing' | 'failed'>('loading');
	let leave = new AbortController();

	function load() {
		leave.abort();
		leave = new AbortController();
		const { signal } = leave;
		status = 'loading';
		if (!id) {
			status = 'missing';
			return;
		}
		oceanEvent(id, signal).then(
			(answer) => {
				if (signal.aborted) return;
				const to = answer && counterpartAddress(answer, chosen);
				if (to) return location.replace(to);
				event = answer;
				status = !answer ? 'missing' : answer.state === 'unavailable' ? 'failed' : 'shown';
			},
			() => {
				if (!signal.aborted) status = 'failed';
			}
		);
	}

	// The shell is built without an id, so it reads the address and not the router's parameters.
	function idInAddress(): string {
		const segment = location.pathname.match(/^\/atlas\/event\/([^/]+)\/?$/)?.[1] ?? '';
		try {
			return decodeURIComponent(segment);
		} catch {
			return '';
		}
	}

	onMount(() => {
		id = idInAddress();
		chosen = namedBaseline(location.search);
		load();
		return () => leave.abort();
	});
</script>

<PageHead title="Ocean event · Bathys" index={false} />

<main data-reg="1">
	<article>
		<noscript><p>This page needs JavaScript to show an event.</p></noscript>
		{#if status === 'shown' && event}
			<EventView
				{event}
				{chosen}
				placeName={event.place_id ? data.places[event.place_id] : undefined}
			/>
		{:else}
			<h1>Ocean event</h1>
			{#if status === 'failed'}
				<p>Data unavailable</p>
				<button type="button" onclick={load}>Try again</button>
			{:else if status === 'missing'}
				<p>No such event.</p>
			{:else}
				<p aria-busy="true"></p>
			{/if}
		{/if}
	</article>
</main>

<style>
	main {
		padding-block: 34px 72px;
		padding-inline: var(--gutter, 16px);
		max-inline-size: 1240px;
		margin-inline: auto;
	}
	/* The room of a shown event, held while it is asked, so that the footer does not move. */
	p[aria-busy] {
		min-block-size: 75vh;
	}
</style>
