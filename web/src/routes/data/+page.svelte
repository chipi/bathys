<script lang="ts">
	import PageHead from '#lib/components/shell/PageHead.svelte';
	import { datasetName, heldDatasets, type Datasets } from '#lib/api.ts';
	import { ask, type Asked } from '#lib/components/ui/ask.ts';
	import { shortDay } from '#lib/components/ui/format.ts';
	import StateMark from '#lib/components/ui/StateMark.svelte';
	import DataTabs from '#lib/components/watch/DataTabs.svelte';
	import WatchBlock from '#lib/components/watch/WatchBlock.svelte';
	import { data as words, globe, live as liveWords } from '#lib/strings/index.ts';
	import { citeId, sourcesLine, type ShownDataset } from './snapshot.ts';

	const text = words.sources;
	const maps = globe.credits;
	const CC_BY = 'https://creativecommons.org/licenses/by/4.0/';
	const MARK = {
		current: 'st-current',
		waiting: 'st-late',
		delayed: 'st-late',
		unavailable: 'st-down'
	} as const;

	// `initial` is what a test renders in place of an answer: no request runs on the server.
	let {
		data = { snapshot: [] }
	}: { data?: { snapshot: ShownDataset[]; initial?: Asked<Datasets> } } = $props();

	// Only the snapshot knows a licence, a cadence and a provider's page.
	const whole = $derived(data.snapshot.length > 0);
	const line = $derived(sourcesLine(data.snapshot));
	const columns = $derived(whole ? text.columns : text.bareColumns);

	let answered = $state<Asked<Datasets> | null>(null);
	let attempt = $state(0);
	const asked = $derived(answered ?? data.initial ?? { phase: 'before' as const });

	$effect(() => {
		void attempt;
		return ask(heldDatasets, (next) => (answered = next));
	});

	const rows = $derived.by(() => {
		const held = asked.phase === 'answered' ? asked.answer.datasets : [];
		const key = (item: { provider: string; dataset_id: string }) =>
			JSON.stringify([item.provider, item.dataset_id]);
		const fresh = new Map(held.map((item) => [key(item), item]));
		const known = new Set(data.snapshot.map(key));
		return [
			...data.snapshot.map((entry) => ({ entry, held: fresh.get(key(entry)) })),
			...held.filter((item) => !known.has(key(item))).map((held) => ({ entry: undefined, held }))
		].map(({ entry, held }) => {
			const { provider, dataset_id } = (entry ?? held)!;
			return {
				key: key({ provider, dataset_id }),
				source: entry?.title ?? datasetName({ dataset_id, short_name: held?.short_name }),
				provider,
				entry,
				held
			};
		});
	});
</script>

<PageHead title={text.title} description={line} />

<main class="sources" data-reg="3">
	<header class="src-head">
		<h1>{words.pages.sources}</h1>
		<p>{line}</p>
		<DataTabs here="sources" />
	</header>

	<WatchBlock />

	<!-- svelte-ignore a11y_no_noninteractive_tabindex (the keyboard has to reach a box that scrolls) -->
	<div class="table-scroll" role="region" aria-label={text.table} tabindex="0">
		<table class="data src-table">
			<thead>
				<tr>
					{#each columns as column (column)}
						<th>{column}</th>
					{/each}
				</tr>
			</thead>
			{#if rows.length}
				<tbody>
					{#each rows as { key, source, provider, entry, held } (key)}
						<tr>
							<td>{source}</td>
							<td>{provider}</td>
							{#if whole}
								<td>
									{#if entry?.licence_url}
										<a href={entry.licence_url} rel="noopener">{entry.licence} {words.leaves}</a>
									{:else}
										{entry?.licence ?? text.notListed}
									{/if}
								</td>
							{/if}
							<td class="mono">
								{#if whole}
									<span class="line">{entry?.cadence ?? text.notListed}</span>
								{/if}
								{#if held}
									<span class="line">
										{whole ? text.weAsk : ''}
										{held.asks ? text.asks[held.asks] : text.notAsked}
									</span>
								{/if}
							</td>
							<td class="mono">
								{#if held}
									{#if held.status}
										<span class="line">
											<b class={['st', MARK[held.status]]}
												>{text.status[held.status](held.provider)}</b
											>
										</span>
									{/if}
									{#if held.newest_day}
										<span
											>{held.slow ? text.newestPublished : text.upTo}
											<time datetime={held.newest_day}>{shortDay(held.newest_day)}</time></span
										>
									{:else}
										<span
											>{text.retrieved}
											<time datetime={held.retrieved_at}>{shortDay(held.retrieved_at)}</time></span
										>
									{/if}
								{:else}
									<StateMark state="unavailable" />
								{/if}
							</td>
							{#if whole}
								<td>
									{#if entry?.landing_url}
										<a
											href={entry.landing_url}
											rel="noopener"
											aria-label={words.leavesLabel(text.getFrom(source))}
											>{text.getIt} {words.leaves}</a
										>
									{:else}
										{text.notListed}
									{/if}
								</td>
							{/if}
						</tr>
					{/each}
				</tbody>
			{/if}
		</table>
	</div>
	{#if asked.phase === 'asking' && !rows.length}
		<p class="stamp" aria-busy="true">{liveWords.loading}</p>
	{:else if !rows.length}
		<p class="stamp">{text.empty}</p>
	{/if}
	{#if asked.phase === 'failed'}
		<p><button type="button" class="retry" onclick={() => attempt++}>{liveWords.retry}</button></p>
	{/if}

	{#if whole}
		<section class="citations" id="cite" aria-labelledby="cite-h">
			<h2 id="cite-h">{text.cite}</h2>
			{#each data.snapshot as entry (JSON.stringify([entry.provider, entry.dataset_id]))}
				<p id={citeId(entry.dataset_id)}>{entry.credit_text}</p>
			{/each}
		</section>
	{/if}

	<!-- Every provider's wording in full; the Globe names each and links here. -->
	<section class="basemap" aria-labelledby="basemap-h">
		<h2 id="basemap-h">{maps.heading}</h2>
		<p id="map-gebco">{maps.gebco}</p>
		<p id="map-nasa">{maps.nasa}</p>
		<p id="map-eox">{maps.eox} <a href={CC_BY} rel="noopener external">{maps.licence}</a></p>
		<p id="map-emodnet">
			{maps.emodnet} <a href={CC_BY} rel="noopener external">{maps.licence}</a>
		</p>
		<p id="map-osm">
			{maps.osm}
			<a href="https://www.openstreetmap.org/copyright" rel="noopener external">{maps.copyright}</a>
		</p>
		<p id="map-cesium">{maps.render}</p>
	</section>
</main>

<style>
	.citations,
	.basemap {
		margin-block-start: 32px;
		overflow-wrap: anywhere;
		font-size: 0.85rem;
	}
	.citations h2,
	.basemap h2 {
		font-size: 1.3rem;
		margin-block-end: 8px;
	}
	.line {
		display: block;
	}
	/* A provider's name in the mark can be long. */
	.st {
		white-space: normal;
	}
	.retry {
		min-block-size: 44px;
		padding: 0 14px;
		font: 0.9rem var(--text-font);
		color: var(--ink);
		background: none;
		border: 1px solid var(--rule);
		border-radius: var(--radius-ctl);
		cursor: pointer;
	}
</style>
