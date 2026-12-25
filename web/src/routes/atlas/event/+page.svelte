<script lang="ts">
	import { onMount } from 'svelte';
	import { oceanEvent, type OceanEvent } from '#lib/api.ts';

	let id = '';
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
		load();
		return () => leave.abort();
	});

	const values = $derived.by(() => {
		if (!event) return [];
		const rows: [string, string | number | null][] = [
			['Kind', event.kind],
			['Status', event.status],
			['Region', event.region_id],
			['Since', event.since],
			['Until', event.until],
			['Days', event.day_count],
			['Severity level', event.severity_level],
			['Peak anomaly', event.peak_anomaly],
			['Peak day', event.peak_day],
			['Area (km²)', event.area_km2],
			['Latitude', event.lat],
			['Longitude', event.lon],
			['Baseline', event.baseline],
			['Method version', event.method_version]
		];
		return rows.filter(([, value]) => value !== null);
	});
	const credit = $derived(event?.evidence.find((item) => item.id === event?.evidence_id));
</script>

<svelte:head>
	<title>Ocean event · Bathys</title>
</svelte:head>

<main>
	<article>
		<h1>Ocean event</h1>
		<noscript><p>This page needs JavaScript to show an event.</p></noscript>
		{#if status === 'failed'}
			<p>Data unavailable</p>
			<button type="button" onclick={load}>Try again</button>
		{:else if status === 'missing'}
			<p>No such event.</p>
		{:else if status === 'shown' && event}
			<p data-event={event.id}>{event.id}</p>
			<dl>
				{#each values as [label, value] (label)}
					<dt>{label}</dt>
					<dd>{value}</dd>
				{/each}
			</dl>
			{#if credit}<p><small>{credit.credit_text} ({credit.licence})</small></p>{/if}
			<p><small>Data: {event.state}</small></p>
		{:else}
			<p aria-busy="true"></p>
		{/if}
	</article>
</main>

<style>
	p[aria-busy] {
		min-block-size: 3rem;
	}
</style>
