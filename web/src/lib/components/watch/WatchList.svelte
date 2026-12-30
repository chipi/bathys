<!-- What we watch: one row a question, with today's answer and a small drawing of its own data. -->
<script lang="ts">
	import { ask, type Asked } from '#lib/components/ui/ask.ts';
	import { longDay, shortDay } from '#lib/components/pulse/front/front.ts';
	import { watch as words, watched } from '#lib/strings/watch.ts';
	import { askDrawing, askToday, notHeld } from '#lib/watch/ask.ts';
	import { headline, sentences } from '#lib/watch/sentences.ts';
	import { WATCH_IDS, type Drawing, type Today, type WatchId } from '#lib/watch/types.ts';
	import SmallMap from './SmallMap.svelte';
	import Spark from './Spark.svelte';

	type Phase = Asked<Today> | { phase: 'empty' };

	let { initial = {} }: { initial?: Partial<Record<WatchId, Phase>> } = $props();

	let asked = $state<Partial<Record<WatchId, Phase>>>({});
	let drawings = $state.raw<Partial<Record<WatchId, Drawing>>>({});
	let attempt = $state(0);

	$effect(() => {
		void attempt;
		const stops = WATCH_IDS.map((id) =>
			ask(
				async (leave) => {
					try {
						const today = await askToday(id, leave);
						// The drawing is an extra: a value stands without it.
						askDrawing(today, leave).then(
							(drawing) => drawing && (drawings = { ...drawings, [id]: drawing }),
							() => {}
						);
						return today;
					} catch (error) {
						if (notHeld(error)) return null;
						throw error;
					}
				},
				(next) =>
					(asked[id] =
						next.phase !== 'answered'
							? next
							: next.answer
								? { phase: 'answered', answer: next.answer }
								: { phase: 'empty' })
			)
		);
		return () => stops.forEach((stop) => stop());
	});

	const rows = $derived(
		WATCH_IDS.map((id) => {
			const phase: Phase = asked[id] ?? initial[id] ?? { phase: 'before' };
			const answer = phase.phase === 'answered' ? phase.answer : null;
			return {
				id,
				of: watched[id],
				phase,
				answer,
				said: answer && headline(answer),
				drawing: answer ? drawings[id] : undefined
			};
		})
	);
	const until = (a: Today) =>
		[
			words.upTo(shortDay(a.day)),
			a.lag_days > 0 ? words.behind : a.preliminary ? words.preliminary : ''
		]
			.filter(Boolean)
			.join(', ');
	// Said once, over the list: what is late of NOAA's temperature and what follows from it.
	const late = $derived(
		rows.flatMap((row) =>
			row.answer?.state === 'late' && row.id !== 'reef-heat' ? [row.answer] : []
		)[0]
	);
</script>

{#if late}
	<p class="late">
		{words.late(longDay(late.newest_input_day))}
		{words.arrives('NOAA', late.last_loaded && shortDay(late.last_loaded))}
	</p>
{/if}

<ul class="watched">
	{#each rows as { id, of, phase, answer, said, drawing } (id)}
		<li data-watch={id}>
			<div class="what">
				<h2><a href="/data/watch/{id}">{of.name}</a></h2>
				<p>{of.question}</p>
			</div>
			{#if answer && said}
				<p class="value"><b>{said.value}</b> <span>{said.unit}</span></p>
				<div class="said">
					<p>{sentences(answer)[0]}</p>
					<p class="until">{until(answer)}</p>
				</div>
			{:else}
				<p class="value wait" aria-busy={phase.phase === 'asking'}>
					{#if phase.phase === 'failed'}
						{words.states.failed}
						<button type="button" onclick={() => attempt++}>{words.states.retry}</button>
					{:else if phase.phase === 'empty'}
						{words.states.empty}
					{:else if phase.phase === 'asking'}
						{words.states.loading}
					{/if}
				</p>
			{/if}
			<div class="drawing">
				{#if drawing?.kind === 'line'}
					<Spark values={drawing.values} first={drawing.first} last={drawing.last} />
				{:else if drawing?.kind === 'map'}
					<SmallMap {id} info={drawing.info} grid={drawing.grid} />
				{:else}
					<div class="ground"></div>
				{/if}
			</div>
		</li>
	{/each}
</ul>

<style>
	.late {
		max-inline-size: 56em;
		margin: 6px 0 0;
		color: var(--muted);
		font-size: 0.86rem;
	}
	.watched {
		margin: 16px 0 0;
		padding: 0;
		list-style: none;
	}
	li {
		display: grid;
		grid-template:
			'what value drawing'
			'what said drawing' auto / 230px minmax(0, 1fr) 300px;
		grid-template-rows: auto 1fr;
		column-gap: 32px;
		padding-block: 16px;
		border-block-start: 1px solid var(--rule);
		min-block-size: 170px;
	}
	.what {
		grid-area: what;
	}
	h2 {
		margin: -10px 0 0;
		font-size: 1.25rem;
		font-weight: 400;
		letter-spacing: 0;
	}
	h2 a {
		display: inline-flex;
		align-items: center;
		min-block-size: 44px;
		color: var(--ink);
	}
	p {
		margin: 0;
	}
	.what p,
	.until,
	.value span,
	.wait {
		color: var(--muted);
		font-size: 0.86rem;
	}
	.value {
		grid-area: value;
	}
	.value b {
		font-size: 1.75rem;
		font-weight: 300;
		line-height: 1.2;
	}
	.said {
		grid-area: said;
		max-inline-size: 36em;
	}
	.said p:first-child {
		margin-block: 4px;
	}
	/* Every drawing is as high as the others and starts where the number's figures do. */
	.drawing {
		grid-area: drawing;
		margin-block-start: 6px;
	}
	.ground {
		block-size: 130px;
		background: rgb(230 244 247 / 0.03);
	}
	button {
		min-block-size: 44px;
		padding: 0;
		border: 0;
		background: none;
		color: var(--link);
		font: inherit;
		text-decoration: underline;
		cursor: pointer;
	}
	/* On a phone the drawing stands beside the number where the width allows. */
	@media (max-width: 899px) {
		li {
			grid-template:
				'what what'
				'value drawing'
				'said said' auto / minmax(0, 1fr) 46%;
			column-gap: 14px;
			row-gap: 6px;
			min-block-size: 0;
		}
		.ground {
			block-size: 80px;
		}
	}
	@media (max-width: 339px) {
		li {
			grid-template:
				'what'
				'value'
				'drawing'
				'said' auto / minmax(0, 1fr);
		}
	}
</style>
