<script lang="ts">
	import { onMount } from 'svelte';
	import type { Snapshot } from './$types';
	import { keptPlace } from '#lib/components/pulse/keep.svelte.ts';
	import { afterNavigate } from '$app/navigation';
	import PageHead from '#lib/components/shell/PageHead.svelte';
	import IceHero from '#lib/components/pulse/ice/IceHero.svelte';
	import IceSeas from '#lib/components/pulse/ice/IceSeas.svelte';
	import IceStripes from '#lib/components/pulse/ice/IceStripes.svelte';
	import IceYears from '#lib/components/pulse/ice/IceYears.svelte';
	import { largerThan, signed, type IceData, type Pole } from '#lib/components/pulse/ice/ice.ts';
	import { late, longDay, shortDay } from '#lib/components/pulse/front/front.ts';
	import { figureFrames, iceBundle, type EvidenceRecord } from '#lib/api.ts';
	import { shell } from '#lib/strings/index.ts';
	import { averageOf, stateLine } from '#lib/strings/pulse-shared.ts';
	import { ice as words } from '#lib/strings/pulse-ice.ts';

	type Onward = { kind: 'article' | 'story'; href: string; title: string };
	type Pictures = Record<Pole, { relief: string | null; sea: string | null }>;
	const NONE = { relief: null, sea: null };
	let { data }: { data?: { pictures: Pictures; onward?: Onward[] } } = $props();

	let bundle = $state.raw<IceData | null>(null);
	let grid = $state.raw<Uint8Array | null>(null);
	let evidence = $state.raw<EvidenceRecord | null>(null);
	let failed = $state(false);
	let now = $state(0);
	let pole = $state<Pole>('N');

	// Back from another page: the same place in this one, once its body stands.
	const kept = keptPlace(
		() => null,
		() => {}
	);
	export const snapshot: Snapshot = kept.snapshot;
	$effect(() => void kept.arrive(!!bundle));

	onMount(() => {
		const leave = new AbortController();
		now = Date.now();
		const load = async () => {
			const answer = await iceBundle(leave.signal);
			bundle = answer.data;
			evidence = answer.evidence[0];
			grid = await figureFrames('sea-ice', answer.data.shown.slice(0, 4), answer.rev, leave.signal);
		};
		load().catch(() => {
			if (!leave.signal.aborted) failed = true;
		});
		return () => leave.abort();
	});

	// Read in the browser only: a prerendered page has no query.
	afterNavigate(() => {
		pole = new URLSearchParams(location.search).get('pole') === 'antarctic' ? 'S' : 'N';
	});

	const figures = $derived.by(() => {
		if (!bundle) return [];
		const { N, S } = bundle.poles;
		const there = N.extent - N.usual;
		return [
			{ value: N.extent.toFixed(2), label: words.strip.arctic(shortDay(bundle.shown)) },
			{
				value: signed(there),
				label: words.strip.there(N.usual.toFixed(2)) + largerThan(Math.abs(there))
			},
			{ value: signed(S.extent - S.usual), label: words.strip.around(S.usual.toFixed(2)) }
		];
	});
</script>

<PageHead title={`${words.title} · ${shell.nav.pulse} · Bathys`} description={words.line} />

<main class="pulse pi" data-reg="1">
	<IceHero data={bundle} {grid} {pole} pictures={data?.pictures ?? { N: NONE, S: NONE }} {failed} />

	<div class={{ 'pi-day': !bundle && !failed }}>
		{#if bundle}
			<ul class="pi-three">
				{#each figures as figure (figure.label)}
					<li><b>{figure.value}</b><span>{figure.label}</span></li>
				{/each}
			</ul>
			<p class="pi-basis">
				{stateLine(
					`To ${longDay(bundle.shown)}`,
					averageOf(...bundle.baseline),
					now > 0 && late(bundle.shown, now) ? words.where.late(longDay(bundle.shown)) : ''
				)}
				{words.strip.record}
				{words.read.hint}
				{#if bundle.poles[pole].beyond >= 0.005}
					{words.strip.beyond(words.poles[pole], bundle.poles[pole].beyond.toFixed(2))}
				{/if}
			</p>
			<IceYears data={bundle} {pole} />
			<IceStripes data={bundle} {pole} />
			<IceSeas data={bundle} {evidence} {now} onward={data?.onward ?? []} />
		{/if}
	</div>
</main>

<style>
	main.pi {
		--pf-edge: max(var(--gutter), calc((100% - 1240px) / 2 + var(--gutter)));
		max-width: none;
		container: pi / inline-size;
		padding: 0 0 60px;
	}
	.pi-three {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		margin: 0;
		padding: 0 var(--pf-edge);
		list-style: none;
		border-block: 1px solid rgb(170 215 235 / 0.16);
		background: #07131f;
	}
	.pi-three li {
		display: grid;
		gap: 3px;
		align-content: start;
		padding-block: 20px;
		padding-inline-start: 34px;
		border-inline-start: 1px solid rgb(170 215 235 / 0.12);
	}
	.pi-three li:first-child {
		border: 0;
		padding-inline-start: 0;
	}
	.pi-three b {
		font-size: 2rem;
		font-weight: 300;
		line-height: 1.1;
	}
	.pi-three span {
		color: var(--muted);
		font-size: 0.86rem;
	}
	.pi-basis {
		margin: 10px 0;
		padding-inline: var(--pf-edge);
		color: var(--muted);
		font-family: var(--text-font);
		font-size: 0.8rem;
	}
	@media (scripting: enabled) {
		.pi-day {
			min-block-size: 100vh;
		}
	}
	@media (max-width: 599px) {
		.pi-three {
			grid-template-columns: minmax(0, 1fr);
		}
		.pi-three li {
			padding: 12px 0;
			border: 0;
		}
	}
</style>
