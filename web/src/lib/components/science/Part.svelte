<script lang="ts">
	import type { Component } from 'svelte';
	import { science as words } from '#lib/strings/index.ts';
	import AtlanticDiagram from './AtlanticDiagram.svelte';
	import BalloonDiagram from './BalloonDiagram.svelte';
	import BelowDiagram from './BelowDiagram.svelte';
	import BounceDiagram from './BounceDiagram.svelte';
	import BulgesDiagram from './BulgesDiagram.svelte';
	import BumpDiagram from './BumpDiagram.svelte';
	import ChoicesDiagram from './ChoicesDiagram.svelte';
	import CoastDiagram from './CoastDiagram.svelte';
	import ColourDepthDiagram from './ColourDepthDiagram.svelte';
	import ColumnsDiagram from './ColumnsDiagram.svelte';
	import CoreDiagram from './CoreDiagram.svelte';
	import CrowdedDiagram from './CrowdedDiagram.svelte';
	import CurvesDiagram from './CurvesDiagram.svelte';
	import DepthRecordsDiagram from './DepthRecordsDiagram.svelte';
	import DepthsDiagram from './DepthsDiagram.svelte';
	import DivesDiagram from './DivesDiagram.svelte';
	import EquatorDiagram from './EquatorDiagram.svelte';
	import Explainer from './Explainer.svelte';
	import FigureCard from '../interactive/FigureCard.svelte';
	import HeadsDiagram from './HeadsDiagram.svelte';
	import LampsDiagram from './LampsDiagram.svelte';
	import LayersDiagram from './LayersDiagram.svelte';
	import OrbitsDiagram from './OrbitsDiagram.svelte';
	import OverlapDiagram from './OverlapDiagram.svelte';
	import PartialsDiagram from './PartialsDiagram.svelte';
	import RaysDiagram from './RaysDiagram.svelte';
	import ReachDiagram from './ReachDiagram.svelte';
	import ReefbeltDiagram from './ReefbeltDiagram.svelte';
	import SinkingDiagram from './SinkingDiagram.svelte';
	import SquaresDiagram from './SquaresDiagram.svelte';
	import SqueezeDiagram from './SqueezeDiagram.svelte';
	import StripesDiagram from './StripesDiagram.svelte';
	import VerticalDiagram from './VerticalDiagram.svelte';
	import WallsDiagram from './WallsDiagram.svelte';
	import WeeksDiagram from './WeeksDiagram.svelte';
	import WindowDiagram from './WindowDiagram.svelte';
	import YearDiagram from './YearDiagram.svelte';
	import type { Drawn, PartView } from './types.ts';

	let { part }: { part: PartView } = $props();

	// A diagram may draw from the part's own table.
	type Diagram = Component<{ alt: string; caption: string; table: PartView['table'] }>;
	const DIAGRAMS: Record<Drawn, Diagram> = {
		year: YearDiagram,
		below: BelowDiagram,
		weeks: WeeksDiagram,
		window: WindowDiagram,
		curves: CurvesDiagram,
		lamps: LampsDiagram,
		layers: LayersDiagram,
		columns: ColumnsDiagram,
		colourdepth: ColourDepthDiagram,
		balloon: BalloonDiagram,
		partials: PartialsDiagram,
		squares: SquaresDiagram,
		depths: DepthsDiagram,
		depthrecords: DepthRecordsDiagram,
		heads: HeadsDiagram,
		overlap: OverlapDiagram,
		walls: WallsDiagram,
		squeeze: SqueezeDiagram,
		bulges: BulgesDiagram,
		orbits: OrbitsDiagram,
		rays: RaysDiagram,
		vertical: VerticalDiagram,
		dives: DivesDiagram,
		bump: BumpDiagram,
		atlantic: AtlanticDiagram,
		crowded: CrowdedDiagram,
		sinking: SinkingDiagram,
		bounce: BounceDiagram,
		stripes: StripesDiagram,
		choices: ChoicesDiagram,
		core: CoreDiagram,
		reach: ReachDiagram,
		coast: CoastDiagram,
		equator: EquatorDiagram,
		reefbelt: ReefbeltDiagram
	};
	const Coded = $derived(
		part.figure && part.figure.type !== 'explainer' ? DIAGRAMS[part.figure.type] : null
	);
</script>

{#snippet quotation([text, who]: [string, string])}
	<blockquote class="sa-quote">
		<p>{text}</p>
		<footer class="stamp">{who}</footer>
	</blockquote>
{/snippet}

<section class="sa-part">
	<h2>{part.h}</h2>
	{#each part.ps as paragraph, k (k)}
		<p>{paragraph}</p>
		{#if part.quote && k === part.quoteAfter}{@render quotation(part.quote)}{/if}
	{/each}
	{#if part.list}
		<ul>
			{#each part.list as item, k (k)}
				<li>{item}</li>
			{/each}
		</ul>
	{/if}
	{#if part.table}
		<!-- svelte-ignore a11y_no_noninteractive_tabindex (the keyboard has to reach a box that scrolls) -->
		<div class="table-scroll" role="region" aria-label="{words.cases}: {part.h}" tabindex="0">
			<table class="data sa-cases">
				{#if part.table.head.length}
					<thead>
						<tr>
							{#each part.table.head as name, k (k)}
								<th>{name}</th>
							{/each}
						</tr>
					</thead>
				{/if}
				<tbody>
					{#each part.table.rows as cells, r (r)}
						<tr>
							{#each cells as cell, k (k)}
								{#if k === 0}<th scope="row">{cell}</th>{:else}<td>{cell}</td>{/if}
							{/each}
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		{#if part.table.note}<p class="stamp">{part.table.note}</p>{/if}
	{/if}
	{#if part.quote && part.quoteAfter === null}{@render quotation(part.quote)}{/if}
	{#if part.figure?.type === 'explainer'}
		<Explainer figure={part.figure} />
	{:else if part.figure && Coded}
		<Coded alt={part.figure.alt} caption={part.figure.caption} table={part.table} />
	{/if}
	{#if part.interactive}<FigureCard card={part.interactive} />{/if}
</section>
