<script lang="ts">
	import type { Timeline } from '#lib/api.ts';
	import Citation from '#lib/components/ui/Citation.svelte';
	import { degrees, shortDay, years } from '#lib/components/ui/format.ts';
	import { atlas, heatwave } from '#lib/strings/index.ts';

	interface Props {
		timeline: Timeline;
		// The authored entries that relate to this place, by "kind/id": rows hold no prose.
		authored: Record<string, { name: string; href: string }>;
	}

	let { timeline, authored }: Props = $props();

	const lines = $derived(
		timeline.entries.map((entry) => ({
			...entry,
			key: `${entry.kind}/${entry.ref_id}`,
			known: authored[`${entry.kind}/${entry.ref_id}`]
		}))
	);

	const detected = $derived(lines.some((line) => line.kind === 'event'));
	const written = $derived(lines.some((line) => line.kind !== 'event'));

	// Route 8 names no event's kind; a heatwave's id opens with "mhw-".
	function sentence(entry: Timeline['entries'][number]): string {
		if (!entry.ref_id.startsWith('mhw-')) return heatwave.eventBegan;
		// An older server's answer says nothing of the course.
		if (entry.reached_on === undefined) return heatwave.began;
		const what = heatwave.ofStrength(heatwave.categories[(entry.severity_level ?? 0) - 1]);
		const days = entry.day_count ?? null;
		const course = entry.until && days !== null ? heatwave.lasted(days) : heatwave.stillOn(days);
		const line =
			entry.reached_on === null
				? heatwave.beganInRegion(what, course)
				: entry.reached_on === entry.day
					? heatwave.beganHere(what, course)
					: heatwave.reached(what, shortDay(entry.reached_on), course);
		if (entry.peak_anomaly == null) return line;
		const warmth = degrees(entry.peak_anomaly, 1, false);
		return `${line} ${heatwave.warmest(warmth, years(timeline.baseline))}`;
	}

	const kindName = (kind: string) =>
		(atlas.kinds as Record<string, { one: string } | undefined>)[kind]?.one ?? kind;
</script>

{#if lines.length}
	<ol>
		{#each lines as line (line.key)}
			<li data-kind={line.kind} data-ref={line.ref_id}>
				{#if line.precision === 'year'}
					<time datetime={line.day.slice(0, 4)}>{line.day.slice(0, 4)}</time>
				{:else}
					<time datetime={line.day}>{line.day}</time>
				{/if}
				<span>
					{#if line.kind === 'event'}
						{sentence(line)}
					{:else}
						{kindName(line.kind)}:
						{#if line.known}
							<a href={line.known.href}>{line.known.name}</a>
						{:else}
							{line.ref_id}
						{/if}
					{/if}
				</span>
			</li>
		{/each}
	</ol>
	{#if detected}
		<p class="from">{heatwave.timelineMade(years(timeline.baseline))}</p>
		<Citation records={timeline.evidence} />
	{/if}
	{#if written}<p class="from">{atlas.panel.fromEntries}</p>{/if}
{:else}
	<p>Nothing is recorded</p>
{/if}

<style>
	ol {
		list-style: none;
		margin: 0 0 16px;
		padding: 0;
	}
	li {
		position: relative;
		display: grid;
		gap: 2px;
		margin-inline-start: 4px;
		padding: 0 0 14px 18px;
		border-inline-start: 2px solid var(--rule);
	}
	li::before {
		content: '';
		position: absolute;
		inset-inline-start: -6px;
		inset-block-start: 0.35em;
		inline-size: 10px;
		block-size: 10px;
		border-radius: 50%;
		background: var(--accent);
	}
	time {
		font: 400 0.75rem/1.45 var(--mono-font);
		text-transform: uppercase;
		color: var(--muted);
	}
	.from {
		margin: 0;
		font: 400 0.72rem/1.5 var(--mono-font);
		color: var(--muted);
		overflow-wrap: anywhere;
	}
</style>
