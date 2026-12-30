<script lang="ts">
	import { HALF_PHONE, imageAttrs, position } from '#lib/pictures.ts';
	import PageHead from '#lib/components/shell/PageHead.svelte';
	import ShotCredit from '#lib/components/stories/ShotCredit.svelte';
	import type { FrontRead } from './views.server.ts';
	import { atlas } from '#lib/strings/index.ts';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	let view = $state<'depth' | 'table'>('depth');
	const bands = $derived(
		atlas.bands
			.map((name, band) => ({ name, band, places: data.places.filter((p) => p.band === band) }))
			.filter((one) => one.places.length)
	);
	const front = $derived(data.front);
	const words = atlas.front;
	// On the densest phones the copy of about 960 pixels looks the same as the next, at two thirds the weight.
	const LEAD =
		'(max-width: 700px) and (min-resolution: 2.5dppx) 320px, (max-width: 700px) 100vw, 660px';
</script>

<PageHead title={atlas.title} description={atlas.line} />

<div class="p-atlasindex">
	<main class="atlas" data-reg="1">
		<header class="ai-head">
			<h1>{atlas.name}</h1>
			<p class="ai-sub">{atlas.line}</p>
		</header>

		{#snippet read(card: FrontRead)}
			<a class="fr-read" href={card.href}>
				{#if card.picture}<img
						{...imageAttrs(card.picture.src, `${HALF_PHONE}, 360px`)}
						src={card.picture.src}
						alt=""
						style:object-position={position(card.picture.focal)}
					/>{/if}
				{#if card.picture?.own}<ShotCredit picture={{ own: true }} />{/if}
				<small>{card.animal ? `${card.animal} · ${card.where}` : card.kicker}</small>
				<b>{card.title}</b>
			</a>
		{/snippet}

		<div class="fr-open">
			{#if front.lead}
				<a class="fr-lead" href={front.lead.href}>
					{#if front.lead.picture}<img
							{...imageAttrs(front.lead.picture.src, LEAD, true)}
							src={front.lead.picture.src}
							alt=""
							style:object-position={position(front.lead.picture.focal)}
						/>{/if}
					<span>
						<small
							>{[words.longRead, front.lead.animal, front.lead.where]
								.filter(Boolean)
								.join(' · ')}</small
						>
						<b>{front.lead.title}</b>
						<em>{front.lead.line}</em>
						{#if front.lead.picture?.own}<ShotCredit picture={{ own: true }} />{/if}
					</span>
				</a>
			{/if}
			<ul class="fr-index">
				{#each front.doors as door (door.key)}
					<li>
						<a href={door.href}>
							{#if door.picture}<img
									{...imageAttrs(door.picture.src, '92px')}
									src={door.picture.src}
									alt=""
									style:object-position={position(door.picture.focal)}
								/>{/if}
							<span><b>{door.name}</b><small>{door.line}</small></span>
							<i>{door.count}</i>
						</a>
					</li>
				{/each}
			</ul>
		</div>

		{#if front.follow.length}
			<section class="fr-row" aria-labelledby="fr-follow">
				<header>
					<div>
						<h2 id="fr-follow">{words.follow}</h2>
						<p>{words.followLine}</p>
					</div>
					<a href="/atlas/articles#part-follow-an-animal">{words.allAnimals(front.animals)}</a>
				</header>
				<div class="fr-reads">
					{#each front.follow as card (card.href)}{@render read(card)}{/each}
				</div>
			</section>
		{/if}
		{#if front.dives.length}
			<section class="fr-row" aria-labelledby="fr-dives">
				<header>
					<div>
						<h2 id="fr-dives">{words.dives}</h2>
						<p>{words.divesLine}</p>
					</div>
					<a href="/atlas/articles">{words.allReads}</a>
				</header>
				<div class="fr-reads three">
					{#each front.dives as card (card.href)}{@render read(card)}{/each}
				</div>
			</section>
		{/if}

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
				{#each bands as { name, band, places } (band)}
					<section class="dz-band dz-b{band}" aria-labelledby="dz-{band}">
						<!-- Not a heading: the Lens reads no heading, and a band's name has a note. -->
						<p class="dz-scale" id="dz-{band}">{name}</p>
						<ol class="dz-places">
							{#each places as place (place.id)}
								<li class="dz-p">
									<a class="chip k-place" href={place.href}>{place.name}</a>
									<span class="mono">{place.depth}</span>
								</li>
							{/each}
						</ol>
					</section>
				{/each}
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
	.fr-open a,
	.fr-row a {
		color: var(--ink);
		text-decoration: none;
	}
	.fr-open a:focus-visible,
	.fr-row a:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 3px;
	}
	.fr-open b,
	.fr-row b {
		font-weight: 400;
		letter-spacing: -0.01em;
	}
	.fr-open small,
	.fr-row small {
		color: #b5c8d1;
		font-size: 0.86rem;
		line-height: 1.35;
	}
	.fr-open {
		display: grid;
		grid-template-columns: 1.35fr 1fr;
		gap: 14px;
		margin-top: 16px;
	}
	.ai-head {
		padding-bottom: 0;
	}
	.fr-lead {
		position: relative;
		overflow: hidden;
		min-height: 470px;
		border-radius: 16px;
	}
	.fr-lead img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.fr-lead::after {
		content: '';
		position: absolute;
		inset: 0;
		background: linear-gradient(to top, rgba(3, 10, 18, 0.92), transparent 65%);
	}
	.fr-lead > span {
		position: absolute;
		z-index: 1;
		left: 26px;
		right: 26px;
		bottom: 24px;
		display: grid;
		justify-items: start;
		gap: 6px;
	}
	.fr-lead b {
		font-size: 2.3rem;
		font-weight: 300;
		line-height: 1.1;
	}
	.fr-lead em {
		color: #c9d8df;
	}
	.fr-index {
		display: grid;
		grid-auto-rows: 1fr;
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.fr-index li {
		display: grid;
		border-top: 1px solid var(--rule);
	}
	.fr-index li:last-child {
		border-bottom: 1px solid var(--rule);
	}
	.fr-index a {
		display: grid;
		grid-template-columns: 92px minmax(0, 1fr) auto;
		gap: 18px;
		align-items: center;
		padding: 8px 4px;
	}
	.fr-index img {
		width: 92px;
		height: 58px;
		object-fit: cover;
		border-radius: 8px;
	}
	.fr-index span {
		grid-column: 2;
		display: grid;
		gap: 1px;
	}
	.fr-index b {
		font-size: 1.2rem;
	}
	.fr-index i {
		color: #d5e2e8;
		font-variant-numeric: tabular-nums;
	}
	.fr-row header {
		display: flex;
		justify-content: space-between;
		align-items: end;
		gap: 24px;
		margin: 52px 0 16px;
	}
	.fr-row h2 {
		margin: 0;
		font-weight: 300;
		font-size: 1.9rem;
	}
	.fr-row header p {
		margin: 6px 0 0;
		color: var(--muted);
		max-width: 62ch;
	}
	.fr-row header > a {
		color: var(--link);
		white-space: nowrap;
		min-height: 44px;
		display: inline-flex;
		align-items: center;
	}
	.fr-reads {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 14px;
	}
	.fr-reads.three {
		grid-template-columns: repeat(3, minmax(0, 1fr));
	}
	.fr-read {
		display: grid;
		align-content: start;
		justify-items: start;
		gap: 5px;
	}
	.fr-read img {
		width: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border-radius: 12px;
		margin-bottom: 6px;
	}
	.fr-read b {
		font-size: 1.14rem;
		line-height: 1.25;
	}
	.views {
		margin-top: 52px;
	}
	@media (max-width: 700px) {
		.fr-open {
			grid-template-columns: minmax(0, 1fr);
		}
		.fr-lead {
			min-height: 300px;
		}
		.fr-lead b {
			font-size: 1.7rem;
		}
		.fr-reads,
		.fr-reads.three {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.fr-row header {
			display: block;
		}
	}
</style>
