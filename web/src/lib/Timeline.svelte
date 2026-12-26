<script lang="ts">
	import { placeTimeline, type Timeline } from '#lib/api.ts';
	import TimelineLines from './TimelineLines.svelte';

	interface Props {
		placeId: string;
		// The authored entries that relate to this place, by "kind/id": rows hold no prose.
		authored: Record<string, { name: string; href: string }>;
	}

	let { placeId, authored }: Props = $props();

	let timeline = $state<Timeline | null>(null);
	let failed = $state(false);
	let attempt = $state(0);

	$effect(() => {
		void attempt;
		const leave = new AbortController();
		timeline = null;
		failed = false;
		placeTimeline(placeId, leave.signal).then(
			(answer) => {
				if (!leave.signal.aborted) timeline = answer;
			},
			() => {
				if (!leave.signal.aborted) failed = true;
			}
		);
		return () => leave.abort();
	});
</script>

<section aria-labelledby="timeline-title">
	<h2 id="timeline-title">Timeline</h2>
	{#if failed || timeline?.state === 'unavailable'}
		<p>Data unavailable</p>
		<button type="button" onclick={() => attempt++}>Try again</button>
	{:else if !timeline}
		<p aria-busy="true"></p>
	{:else}
		<TimelineLines {timeline} {authored} />
		<p><small>Data: {timeline.state}</small></p>
	{/if}
</section>

<style>
	p[aria-busy] {
		min-block-size: 3rem;
	}
</style>
