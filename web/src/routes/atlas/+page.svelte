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
					{#each data.places as place, index (place.id)}
						<li class="dz-p dz-b{place.band}" style:--y="{place.at}%">
							{#if place.band !== data.places[index - 1]?.band}
								<span class="dz-scale" aria-hidden="true">{atlas.bands[place.band]}</span>
							{/if}
							<a class="chip k-place" href={place.href}>{place.name}</a>
							<span class="mono">{place.depth}</span>
						</li>
					{/each}
				</ol>
			</figure>
			{#if view === 'depth'}
				<p class="stamp dz-wide">{atlas.depthStamp}</p>
				<p class="stamp dz-narrow">{atlas.depthStampOrder}</p>
			{/if}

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
	.dz-scale,
	.dz-narrow {
		display: none;
	}
	/* One column in order of depth, the bands of the scale named at its left. */
	@media (max-width: 640px) {
		.descent {
			height: auto;
		}
		.descent::after {
			left: 108px;
		}
		.dz-bands,
		.dz-wide {
			display: none;
		}
		.dz-narrow {
			display: block;
		}
		.dz-places {
			position: static;
		}
		.dz-p {
			position: relative;
			top: auto;
			transform: none;
			display: grid;
			grid-template-columns: 84px minmax(0, 1fr);
			align-content: start;
			gap: 2px 28px;
			padding: 12px 10px;
		}
		.dz-p:first-child {
			border-radius: 18px 18px 0 0;
		}
		.dz-p:last-child {
			border-radius: 0 0 18px 18px;
		}
		.dz-b0 {
			background: #0d4a66;
		}
		.dz-b1 {
			background: #0b3550;
		}
		.dz-b2 {
			background: #08213a;
		}
		.dz-b3 {
			background: #040f1f;
		}
		.dz-b4 {
			background: #020812;
		}
		.dz-scale {
			display: block;
			grid-area: 1 / 1 / span 2;
			font: 11px var(--mono-font);
			color: #d3e7ee;
		}
		.dz-p::before {
			left: 102px;
			top: 25px;
		}
		.dz-places .chip,
		.dz-p .mono {
			grid-column: 2;
			justify-self: start;
		}
		.dz-places .chip {
			white-space: normal;
		}
		/* The dot on the line is the place's one dot. */
		.dz-places .chip::before {
			display: none;
		}
		.dz-b0 .mono {
			color: #d3e7ee;
		}
	}
</style>
