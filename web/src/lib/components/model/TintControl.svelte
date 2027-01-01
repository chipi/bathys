<!-- A writer's tool: the craft coloured by how each part is known, with the words for the colours. -->
<script lang="ts">
	import { CONFIDENCE_COLOURS } from '#lib/model/confidence.ts';
	import type { Confidence } from '#lib/model/types.ts';
	import { model as words } from '#lib/strings/model.ts';

	interface Props {
		legend: { confidence: Confidence; parts: number }[];
		tint: boolean;
	}

	let { legend, tint = $bindable() }: Props = $props();
</script>

<div class="mv-tint">
	<button type="button" aria-pressed={tint} onclick={() => (tint = !tint)}>{words.tint}</button>
	{#if tint}
		<ul aria-label={words.legend}>
			{#each legend as entry (entry.confidence)}
				<li>
					<span style:background={CONFIDENCE_COLOURS[entry.confidence]}></span>
					{words.legendCount(words.confidence[entry.confidence], entry.parts)}
				</li>
			{/each}
		</ul>
	{/if}
</div>

<style>
	button {
		font: inherit;
		font-size: 0.85rem;
		color: var(--ink);
		background: transparent;
		border: 1px solid var(--rule);
		border-radius: var(--radius-ctl);
		padding: 6px 14px;
		min-block-size: 44px;
		cursor: pointer;
	}
	button[aria-pressed='true'] {
		background: var(--ink);
		border-color: var(--ink);
		color: var(--bg);
	}
	ul {
		display: flex;
		flex-wrap: wrap;
		gap: 6px 18px;
		margin: 10px 0 0;
		padding: 0;
		list-style: none;
		font-size: 0.85rem;
	}
	span {
		display: inline-block;
		inline-size: 11px;
		block-size: 11px;
		margin-inline-end: 6px;
	}
</style>
