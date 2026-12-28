<script lang="ts">
	import PageHead from '#lib/components/shell/PageHead.svelte';
	import Shot from '#lib/components/atlas/Shot.svelte';
	import DrawnTag from '#lib/components/atlas/DrawnTag.svelte';
	import { catalogueAddress } from '#lib/components/atlas/kinds.ts';
	import { atlas } from '#lib/strings/index.ts';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	let view = $state<'depth' | 'table'>('depth');
	const chips = {
		place: 'k-place',
		species: 'k-species',
		asset: 'k-vessel',
		mission: 'k-exp',
		organization: 'k-vessel'
	};
</script>

<PageHead title={atlas.title} description={atlas.line} />

<div class="p-atlasindex">
	<main class="atlas" data-reg="1">
		<header class="ai-head">
			<h1>{atlas.name}</h1>
			<p class="ai-sub">{atlas.line}</p>
		</header>

		<nav class="kinds" aria-label={atlas.kindsLabel}>
			{#each data.kinds as kind (kind.url)}
				<a href={catalogueAddress(kind.url)}>
					<span class="chip {chips[kind.url]}">{kind.name}</span><span class="mono"
						>{kind.count}</span
					>
				</a>
			{/each}
			{#if data.journeys.length}
				<a href="#journeys">
					<span class="chip k-exp">{atlas.migrations}</span><span class="mono"
						>{data.journeys.length}</span
					>
				</a>
			{/if}
		</nav>

		{#if data.journeys.length}
			<section class="ai-journeys" id="journeys" aria-labelledby="aj-h">
				<h2 id="aj-h">{atlas.journeys}</h2>
				<div class="aj-row">
					{#each data.journeys as journey (journey.id)}
						<a href={journey.href}>
							{#if journey.frame?.type === 'picture'}<Shot
									frame={journey.frame}
									sizes="(max-width: 599px) 100vw, 360px"
									silent
								/>{/if}
							<DrawnTag frame={journey.frame} />
							<span class="mono">{journey.region}</span><b>{journey.title}</b>
						</a>
					{/each}
				</div>
			</section>
		{/if}
		<p class="every"><a href="/atlas/articles">{atlas.articles.title}</a></p>

		{#if data.places.length}
			<div class="views seg" role="group" aria-label={atlas.viewLabel}>
				<button type="button" aria-pressed={view === 'depth'} onclick={() => (view = 'depth')}>
					{atlas.byDepth}
				</button>
				<button type="button" aria-pressed={view === 'table'} onclick={() => (view = 'table')}>
					{atlas.tableView}
				</button>
			</div>

			<figure class="descent" aria-label={atlas.depthFigure} hidden={view !== 'depth'}>
				<ol class="dz-bands" aria-hidden="true">
					{#each atlas.bands as band, index (band)}
						<li style:--h="{data.bands[index]}%"><span>{band}</span></li>
					{/each}
				</ol>
				<ol class="dz-places">
					{#each data.places as place (place.id)}
						<li class="dz-p" style:--y="{place.at}%">
							<a class="chip k-place" href={place.href}>{place.name}</a>
							<span class="mono">{place.depth}</span>
						</li>
					{/each}
				</ol>
			</figure>
			{#if view === 'depth'}<p class="stamp">{atlas.depthStamp}</p>{/if}

			<div class="table-scroll" hidden={view !== 'table'}>
				<table class="data ai-table">
					<thead>
						<tr>
							<th>{atlas.columns.place}</th>
							<th>{atlas.columns.kind}</th>
							<th>{atlas.columns.depth}</th>
						</tr>
					</thead>
					<tbody>
						{#each data.places as place (place.id)}
							<tr>
								<td><a class="chip k-place" href={place.href}>{place.name}</a></td>
								<td>{place.type}</td>
								<td class="mono">{place.depth}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{/if}
	</main>
</div>

<style>
	[hidden] {
		display: none;
	}
	.every {
		margin-block: 20px;
	}
	.every a {
		display: inline-block;
		min-height: 44px;
		line-height: 44px;
		font-weight: 600;
	}
	.every a:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 3px;
	}
	.dz-places .chip {
		white-space: nowrap;
	}
	/* A long name and its depth take a second line downwards, away from the dot they hang by. */
	@media (max-width: 640px) {
		.dz-p {
			right: 0;
			flex-wrap: wrap;
			row-gap: 0;
			column-gap: 8px;
			translate: 0 -11px;
			transform: none;
		}
		.dz-p::before {
			top: 11px;
		}
		.dz-places .chip {
			white-space: normal;
		}
	}
</style>
