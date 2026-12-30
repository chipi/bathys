<!-- Three quiet columns under the page: the data, the method, and what a reader can take along. -->
<script lang="ts">
	import type { EvidenceRecord } from '#lib/api.ts';
	import type { Snippet } from 'svelte';
	import Citation from '#lib/components/ui/Citation.svelte';
	import { front } from '#lib/strings/pulse-front.ts';
	import { late, longDay } from './front.ts';

	let {
		last,
		now,
		evidence,
		baselines,
		article,
		open = $bindable(false),
		children
	}: {
		// The day's data, where it has arrived.
		last: string | null;
		now: number;
		evidence: EvidenceRecord | null;
		baselines: string | null;
		article: string;
		open?: boolean;
		// The figures as tables, with their sources.
		children: Snippet;
	} = $props();

	const words = front.foot;
</script>

<div class="pf-footing">
	<div class="columns">
		<section>
			<h3>{words.data}</h3>
			<p>{words.dataLine('1982')}</p>
			{#if last}<p>{words.fresh(longDay(last), now > 0 && late(last, now))}</p>{/if}
		</section>
		<section>
			<h3>{words.method}</h3>
			<p>{words.methodLine}</p>
			{#if baselines}<p><a href={baselines}>{article}</a></p>{/if}
		</section>
		<section>
			<h3>{words.take}</h3>
			{#if evidence}<Citation records={[evidence]} named />{/if}
		</section>
	</div>
	<details bind:open>
		<summary>{words.tables}</summary>
		{@render children()}
	</details>
</div>

<style>
	.pf-footing {
		margin-block-start: 64px;
		padding-block-start: 24px;
		border-block-start: 1px solid rgb(170 215 235 / 0.18);
	}
	.columns {
		display: grid;
		gap: 24px 56px;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
	}
	h3 {
		margin: 0 0 8px;
		font-size: 1rem;
	}
	p {
		margin: 0 0 6px;
		color: var(--muted);
		font-size: 0.9rem;
		line-height: 1.5;
	}
	a {
		display: inline-block;
		min-block-size: 44px;
		line-height: 44px;
	}
	summary {
		display: flex;
		align-items: center;
		min-block-size: 44px;
		margin-block-start: 16px;
		color: var(--link);
		cursor: pointer;
	}
</style>
