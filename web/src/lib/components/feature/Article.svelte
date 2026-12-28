<script lang="ts">
	import { imageAttrs, position } from '#lib/pictures.ts';
	import { featureAddress } from '#lib/address.ts';
	import Cite from '#lib/components/ui/Cite.svelte';
	import Todo from '#lib/components/ui/Todo.svelte';
	import { atlas, feature } from '#lib/strings/index.ts';
	import Blocks from './Blocks.svelte';
	import CreditLine from './CreditLine.svelte';
	import { ownLabel } from './label.ts';
	import Plate from './Plate.svelte';
	import RouteMap from './RouteMap.svelte';
	import type { ArticleView } from './types.ts';

	let { view }: { view: ArticleView } = $props();

	const photos = $derived.by(() => {
		const shown = [view.hero, ...view.blocks.map((b) => ('photo' in b ? b.photo : null))];
		const credits = shown.flatMap((p) => (p?.credit ? [p.credit] : []));
		return [...new Set(credits.map((c) => `${c.author} (${c.licence})`))].join('; ');
	});
	const drawn = $derived(view.blocks.some((b) => b.type === 'sketch'));
	// The title takes the lower corner away from the subject and stops at the focal point.
	const free = $derived.by(() => {
		const x = view.hero?.noFreeArea ? undefined : view.hero?.focal?.[0];
		return x === undefined
			? undefined
			: { right: x < 0.5, width: `${Math.round(Math.max(x, 1 - x) * 100)}%` };
	});
</script>

<main class="ft" data-reg="1">
	<header class={['ft-open', view.hero?.noFreeArea && 'ft-below']}>
		{#if view.hero}
			<img
				{...imageAttrs(
					view.hero.src,
					view.hero.own
						? '(max-width: 1399px) 100vw, (orientation: portrait) 130vh, 100vw'
						: '(max-width: 599px) 100vw, (orientation: portrait) 130vh, 100vw',
					true
				)}
				src={view.hero.src}
				alt={view.hero.alt}
				style:object-position={position(view.hero.focal)}
			/>
		{/if}
		<div
			class={['ft-open-t', free && 'ft-free', free?.right && 'ft-right']}
			style:--ft-free={free?.width}
		>
			<span class="ft-kicker">{view.kicker}</span>
			<h1>{view.title}</h1>
			<p class="ft-dek">{view.dek}</p>
			{#if !view.hero}<span><Todo note="featureOpening" /></span>{/if}
		</div>
		{#if view.hero?.own}
			<p class="ft-credit ft-drawn stamp">
				{view.hero.caption}
				{ownLabel(view.hero.caption ?? '', feature.illustration)}
			</p>
		{:else if view.hero?.credit}
			<p class="ft-credit stamp"><CreditLine credit={view.hero.credit} /></p>
		{/if}
	</header>
	<div class="ft-paper">
		<article class="ft-body">
			{#if view.plate}<Plate
					plate={view.plate}
					colophonHref={view.colophonHref}
					priority={!view.hero}
				/>{/if}
			<section class="ft-glance ft-margin" aria-label={feature.glance}>
				<dl>
					{#each view.facts as fact, i (i)}
						<div>
							<dt>{fact.label}</dt>
							<dd>{fact.value}</dd>
						</div>
					{/each}
				</dl>
				{#if view.globeHref}<a class="ft-btn" href={view.globeHref}>{feature.globe}</a>{/if}
			</section>
			{#if view.route}<RouteMap route={view.route} />{/if}
			<p class="ft-byline">{feature.atlas} · <a href={view.place.href}>{view.place.name}</a></p>
			<Blocks {view} />
			<aside class="ft-aside ft-wide">
				{#if view.related.length}
					<div class="ft-box">
						<h3>{view.science ? feature.science : feature.inAtlas}</h3>
						<ul>
							{#each view.related as link, i (i)}
								<li>
									{#if link.href}<a href={link.href}>{link.name}</a>{:else}{link.name}{/if}
								</li>
							{/each}
						</ul>
					</div>
				{/if}
				{#if view.data}
					<div class="ft-box">
						<h3>{feature.data}</h3>
						<p>{view.data}</p>
					</div>
				{/if}
			</aside>
		</article>
		<section class="ft-notes">
			<h3>{feature.sources}</h3>
			<ol>
				{#each view.sources as source, i (i)}
					<li>
						<a href={source.url} target="_blank" rel="noopener noreferrer external">
							{source.label} ↗
						</a>
					</li>
				{/each}
			</ol>
			<p>{view.reviewed ? feature.reviewedOn(view.reviewed) : feature.notReviewed}</p>
			{#if !view.reviewed}<Todo note="review" />{/if}
			<p>
				{#if photos}{feature.photos(photos)}{/if}
				{#if view.route?.base}{feature.ourMap}{/if}
				{#if drawn}{feature.sketches}{/if}
				{feature.drafted}
				{#if view.creditsHref}<a href={view.creditsHref}>{feature.credits}</a>{/if}
			</p>
			<Cite title={view.title} path={featureAddress(view.id)} date={view.reviewed} />
			<p><a href="/atlas/articles">{atlas.articles.title}</a></p>
		</section>
		{#if view.more.length}
			<section class="ft-more">
				<h3>{view.hero ? feature.more : feature.journeys}</h3>
				<div class="ft-more-row">
					{#each view.more as other (other.href)}
						<a href={other.href}>
							{#if other.src}
								<img
									{...imageAttrs(other.src, '(max-width: 499px) 100vw, 260px')}
									src={other.src}
									alt=""
									style:object-position={position(other.focal)}
								/>
							{/if}
							{#if other.own}<small>{atlas.panel.ownCredit}</small>{/if}
							<span>{other.kicker}</span>
							<b>{other.title}</b>
						</a>
					{/each}
				</div>
			</section>
		{/if}
	</div>
</main>

<style>
	/* No gallery opens from a picture here yet, so none offers to zoom. */
	.ft :global(.ft-fig img) {
		cursor: auto;
	}
	.ft-byline a {
		color: inherit;
	}
	.ft-box p {
		margin: 0;
	}
</style>
