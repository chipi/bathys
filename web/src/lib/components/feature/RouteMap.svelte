<script lang="ts">
	import { rung } from '#lib/pictures.ts';
	import { feature } from '#lib/strings/index.ts';
	import { drawRoute } from './map.ts';
	import SeasonStrip from './SeasonStrip.svelte';
	import type { Route } from './types.ts';

	let { route }: { route: Route } = $props();

	const map = $derived(drawRoute(route));
	let month = $state<number>();
	const chosen = $derived(month ?? Number(Object.keys(route.months)[0] ?? 1));
	const joined = $derived(route.segs.length > 0);
</script>

<figure class="ft-fig ft-margin ft-mapfig">
	<div class="ft-mapcol">
		<div class="ft-map" style:aspect-ratio={map.ratio}>
			<svg viewBox={map.viewBox} role="img" aria-label={feature.mapAlt(route.name)}>
				{#if route.base}
					<image
						href={rung(route.base, 1600)}
						x="0"
						y="0"
						width="100"
						height="100"
						preserveAspectRatio="none"
					/>
				{/if}
				{#each route.mapLabels as [x, y, text, kind], i (i)}
					<text
						class="ml ml-{kind}"
						{x}
						{y}
						style="font-size:{map.size *
							(kind === 'sea' ? 1.15 : 0.95)}px;letter-spacing:{map.size * 0.55}px"
						text-anchor="middle">{text}</text
					>
				{/each}
				{#each map.legs as leg, i (i)}
					<path
						class={['rt', leg.dashed && 'd']}
						style="stroke:{leg.colour}"
						vector-effect="non-scaling-stroke"
						d={leg.d}
					/>
					{#if leg.chevron}
						<path
							class="chev"
							style="fill:{leg.colour}"
							transform={leg.chevron.at}
							d={leg.chevron.d}
						/>
					{/if}
				{/each}
				{#each map.points as point (point.i)}
					<circle
						class={['pt', !(route.pts[point.i] ?? []).includes(chosen) && 'off']}
						cx={point.x}
						cy={point.y}
						r={map.r}
						vector-effect="non-scaling-stroke"
					/>
				{/each}
				{#each map.names as name, i (i)}
					<text
						class="pl"
						x={name.x}
						y={name.y}
						style="font-size:{map.size}px;stroke-width:{map.size * 0.22}px"
						text-anchor={name.end ? 'end' : 'start'}>{name.text}</text
					>
				{/each}
				{#each map.notes as note, k (k)}
					<circle class="cn" cx={note.x} cy={note.y} r={map.r * 2.4} />
					<text
						class="cnt"
						x={note.x}
						y={note.y + map.size * 0.36}
						style="font-size:{map.size}px"
						text-anchor="middle">{k + 1}</text
					>
				{/each}
			</svg>
		</div>
		<div class="ft-under">
			<div class="ft-side">
				<ol class="ft-notes-map">
					{#each map.notes as note, k (k)}
						<li><span class="nm-n">{k + 1}</span><b>{note.title}</b>{note.text}</li>
					{/each}
				</ol>
			</div>
			<div class="ft-key">
				<div class="ft-legend">
					{#each route.phases as [name, colour], i (i)}
						<span><i style="border-color:{colour}"></i>{name}</span>
					{/each}
					<span><i class="d"></i>{feature.inferred}</span>
				</div>
				<SeasonStrip phases={route.phases} months={route.months} bind:month />
			</div>
		</div>
	</div>
	<figcaption>
		{route.where}. {joined ? feature.routeNote : feature.placesNote}
		<span class="stamp">
			{#if route.base}{feature.render} ·{/if}
			{joined ? feature.routeSource : feature.placesSource}
		</span>
	</figcaption>
</figure>

<style>
	/* No locator is drawn, so its column is not held open. */
	:global(.ft-margin) .ft-under {
		grid-template-areas: 'legend legend' 'sbar sbar' 'mtext mtext' 'notes notes';
	}
</style>
