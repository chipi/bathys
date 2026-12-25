<script lang="ts">
	import { placeTimeline, type Timeline } from '#lib/api.ts';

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

	const lines = $derived.by(() => {
		const credits = new Map(timeline?.evidence.map((item) => [item.id, item]));
		return (timeline?.entries ?? []).map((entry) => ({
			...entry,
			key: `${entry.kind}/${entry.ref_id}`,
			known: authored[`${entry.kind}/${entry.ref_id}`],
			credit: entry.evidence_id === null ? undefined : credits.get(entry.evidence_id)
		}));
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
		{#if lines.length}
			<ol>
				{#each lines as line (line.key)}
					<li data-kind={line.kind} data-ref={line.ref_id}>
						{#if line.precision === 'year'}
							<time datetime={line.day.slice(0, 4)}>{line.day.slice(0, 4)}</time>
						{:else}
							<time datetime={line.day}>{line.day}</time>
						{/if}
						{line.kind}:
						{#if line.known}
							<a href={line.known.href}>{line.known.name}</a>
						{:else}
							{line.ref_id}
						{/if}
						{#if line.credit}<small>{line.credit.credit_text} ({line.credit.licence})</small>{/if}
					</li>
				{/each}
			</ol>
		{:else}
			<p>Nothing is recorded</p>
		{/if}
		<p><small>Data: {timeline.state}</small></p>
	{/if}
</section>

<style>
	p[aria-busy] {
		min-block-size: 3rem;
	}
</style>
