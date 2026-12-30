<script lang="ts">
	import Onward from '#lib/components/pulse/Onward.svelte';
	import FromPulse from '#lib/components/watch/FromPulse.svelte';
	import type { Onward as Link } from '#lib/server/onward.ts';
	import { onMount } from 'svelte';
	import type { Snapshot } from './$types';
	import { keptPlace } from '#lib/components/pulse/keep.svelte.ts';
	import PageHead from '#lib/components/shell/PageHead.svelte';
	import ReefHero from '#lib/components/pulse/reefs/ReefHero.svelte';
	import ReefList from '#lib/components/pulse/reefs/ReefList.svelte';
	import ReefStripes from '#lib/components/pulse/reefs/ReefStripes.svelte';
	import ReefThreads from '#lib/components/pulse/reefs/ReefThreads.svelte';
	import { figures, type ReefData } from '#lib/components/pulse/reefs/reefs.ts';
	import { late, longDay, shortDay } from '#lib/components/pulse/front/front.ts';
	import { figureFrames, reefBundle, type EvidenceRecord } from '#lib/api.ts';
	import { shell } from '#lib/strings/index.ts';
	import { reefs as words } from '#lib/strings/pulse-reefs.ts';

	type Pictures = { relief: string | null; sea: string | null };
	let { data }: { data?: { pictures: Pictures; pages: string[]; onward?: Link[] } } = $props();

	let bundle = $state.raw<ReefData | null>(null);
	let grid = $state.raw<Uint8Array | null>(null);
	let evidence = $state.raw<EvidenceRecord | null>(null);
	let failed = $state(false);
	let now = $state(0);

	onMount(() => {
		const leave = new AbortController();
		now = Date.now();
		const load = async () => {
			const answer = await reefBundle(leave.signal);
			bundle = answer.data;
			evidence = answer.evidence[0];
			const year = answer.data.shown.slice(0, 4);
			grid = await figureFrames('reef-heat', year, answer.rev, leave.signal);
		};
		load().catch(() => {
			if (!leave.signal.aborted) failed = true;
		});
		return () => leave.abort();
	});

	// Back from a reef's page: the whole list as it was left, and the same place in it.
	let all = $state(false);
	let opened = $state<string | null>(null);
	const kept = keptPlace(
		() => ({ all, opened }),
		(was) => ({ all, opened } = was)
	);
	export const snapshot: Snapshot = kept.snapshot;
	$effect(() => void kept.arrive(!!bundle));

	const three = $derived(bundle ? figures(bundle, shortDay(bundle.shown)) : []);
</script>

<PageHead title={`${words.title} · ${shell.nav.pulse} · Bathys`} description={words.line} />

<main class="pulse pr" data-reg="1">
	<ReefHero
		data={bundle}
		{grid}
		pictures={data?.pictures ?? { relief: null, sea: null }}
		{failed}
	/>

	<div class={{ 'pr-day': !bundle && !failed }}>
		{#if bundle}
			<ul class="pr-three">
				{#each three as figure (figure.label)}
					<li><b>{figure.value}</b><span>{figure.label}</span></li>
				{/each}
			</ul>
			<p class="pr-observed">
				{words.source.state(
					longDay(bundle.shown),
					now > 0 && late(bundle.shown, now) ? words.source.late(longDay(bundle.shown)) : ''
				)}
				{words.source.observed}
				{words.read.hint}
			</p>
			<ReefThreads data={bundle} />
			<ReefStripes data={bundle} />
			<ReefList data={bundle} {evidence} pages={data?.pages ?? []} bind:all bind:opened />
		{/if}
		<FromPulse ids={['reef-heat']} />
		<Onward links={data?.onward ?? []} />
	</div>
</main>

<style>
	/* The view's own light: lagoon blue at the top, the deep at the foot. */
	main.pr {
		--pf-edge: max(var(--gutter), calc((100% - 1240px) / 2 + var(--gutter)));
		--muted: #d3e8f1;
		max-width: none;
		padding: 0 0 60px;
		background: linear-gradient(
			#0a4a78 0,
			#0b4f80 26%,
			#0a4470 48%,
			#083456 72%,
			#06253f 92%,
			#050f1c
		);
		color: #fff;
	}
	.pr-three {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		margin: 0;
		padding: 0 var(--pf-edge);
		list-style: none;
		border-block: 1px solid rgb(200 245 250 / 0.26);
		background: rgb(4 48 80 / 0.55);
	}
	.pr-three li {
		display: grid;
		gap: 3px;
		align-content: start;
		padding-block: 20px;
		padding-inline-start: 34px;
		border-inline-start: 1px solid rgb(170 215 235 / 0.16);
	}
	.pr-three li:first-child {
		border: 0;
		padding-inline-start: 0;
	}
	.pr-three b {
		font-size: 2rem;
		font-weight: 300;
		line-height: 1.1;
	}
	.pr-three span {
		color: var(--muted);
		font-size: 0.86rem;
	}
	.pr-observed {
		margin: 0;
		padding: 10px var(--pf-edge) 0;
		color: var(--muted);
		font-size: 0.86rem;
	}
	@media (scripting: enabled) {
		.pr-day {
			min-block-size: 100vh;
		}
	}
	@media (max-width: 599px) {
		.pr-three {
			grid-template-columns: minmax(0, 1fr);
		}
		.pr-three li {
			padding: 12px 0;
			border: 0;
		}
	}
</style>
