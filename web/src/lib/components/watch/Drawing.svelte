<!-- What a row of the list draws of its own data: lines a value a month, five seas one under the
other, or a small map. -->
<script lang="ts">
	import { degrees } from '#lib/components/ui/format.ts';
	import { watch as words } from '#lib/strings/watch.ts';
	import { factOf } from '#lib/watch/sentences.ts';
	import type { Listed } from '#lib/watch/types.ts';
	import SmallMap from './SmallMap.svelte';
	import Spark from './Spark.svelte';

	let { listed, grid }: { listed: Listed; grid: Uint8Array | null } = $props();

	const drawing = $derived(listed.drawing);
	const names = words.seaNames as Record<string, string>;
	const seas = $derived(
		drawing?.kind === 'line' && listed.id === 'seas'
			? drawing.lines.map((line) => ({ line, value: factOf(listed, line.key) }))
			: []
	);
	const caption = $derived(
		drawing?.kind !== 'line'
			? ''
			: listed.id === 'ocean-temperature'
				? words.captions.temperature(drawing.lines[0].first.slice(0, 4))
				: listed.id === 'el-nino'
					? words.captions.nino(drawing.lines.map((line) => line.first.slice(0, 4)))
					: words.captions.seas(listed.day.slice(0, 4))
	);
</script>

{#if drawing?.kind === 'map' && grid}
	<SmallMap id={listed.id} info={drawing.info} {grid} />
{:else if drawing?.kind === 'line'}
	{#if listed.id === 'seas'}
		<ul>
			{#each seas as { line, value } (line.key)}
				<li>
					<span>{names[line.key]}</span>
					<Spark lines={[line]} height={46} />
					<b>{value === null ? '' : degrees(value, 1, true)}</b>
				</li>
			{/each}
		</ul>
	{:else}
		<Spark lines={drawing.lines} />
	{/if}
	<p>{caption}</p>
{:else}
	<div class="ground"></div>
{/if}

<style>
	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	/* A line wraps rather than clips where the text is large. */
	li {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0 6px;
		min-block-size: 26px;
		color: var(--muted);
		font-size: 0.75rem;
	}
	li > span {
		flex: 0 0 8.2em;
	}
	li > :global(svg) {
		flex: 1 1 60px;
		min-inline-size: 0;
		block-size: 26px;
	}
	b {
		flex: 0 0 4.2em;
		margin-inline-start: auto;
		color: var(--ink);
		font-weight: 400;
		text-align: end;
	}
	p {
		margin: 0;
		color: var(--muted);
		font-size: 0.75rem;
	}
	.ground {
		block-size: 130px;
		background: rgb(230 244 247 / 0.03);
	}
</style>
