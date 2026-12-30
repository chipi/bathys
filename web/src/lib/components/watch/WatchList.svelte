<!-- What we watch: one row a question, with today's answer and a small drawing of its own data. One
request answers the list; a map's grid is asked after it. -->
<script lang="ts">
	import { ask, type Asked } from '#lib/components/ui/ask.ts';
	import { shortDay } from '#lib/components/pulse/front/front.ts';
	import { watch as words, watched } from '#lib/strings/watch.ts';
	import { askGrid, askList } from '#lib/watch/ask.ts';
	import { headline, sentences } from '#lib/watch/sentences.ts';
	import { WATCH_IDS, type Listed, type Today } from '#lib/watch/types.ts';
	import Drawing from './Drawing.svelte';

	let { initial = { phase: 'before' } }: { initial?: Asked<Listed[]> } = $props();

	let answered = $state<Asked<Listed[]> | null>(null);
	let grids = $state.raw<Record<string, Uint8Array>>({});
	let attempt = $state(0);
	const asked = $derived(answered ?? initial);

	$effect(() => {
		void attempt;
		return ask(
			async (leave) => {
				const list = await askList(leave);
				// A drawing is an extra: a value stands without it.
				for (const one of list) {
					if (one.drawing?.kind !== 'map') continue;
					askGrid(one, leave).then(
						(grid) => (grids = { ...grids, [one.id]: grid }),
						() => {}
					);
				}
				return list;
			},
			(next) => (answered = next)
		);
	});

	// Before the answer, the questions that are built; after it, those that are answered.
	const rows = $derived(
		WATCH_IDS.flatMap((id) => {
			const listed =
				asked.phase === 'answered' ? asked.answer.find((one) => one.id === id) : undefined;
			if (asked.phase === 'answered' && !listed) return [];
			return [{ id, of: watched[id], listed, said: listed && headline(listed) }];
		})
	);
	const until = (a: Today) =>
		[
			words.upTo(shortDay(a.day)),
			a.lag_days > 0
				? words.behind
				: a.id === 'ocean-floats'
					? words.stillRising
					: a.preliminary
						? words.preliminary
						: ''
		]
			.filter(Boolean)
			.join(', ');
	// Said once, over the list.
	// Said once, in one line: each provider that is late, with the newest day held of it.
	const late = $derived.by(() => {
		const newest: Record<string, string> = {};
		for (const { listed } of rows) {
			if (listed?.state !== 'late') continue;
			const held = newest[listed.provider];
			if (!held || listed.newest_input_day > held) {
				newest[listed.provider] = listed.newest_input_day;
			}
		}
		return Object.entries(newest).map(([provider, day]) => ({ provider, day: shortDay(day) }));
	});
</script>

{#if late.length}
	<p class="late">
		{late.length === 1 ? words.lateOne(late[0].provider, late[0].day) : words.lateMany(late)}
	</p>
{/if}
{#if asked.phase === 'answered' && !rows.length}
	<p class="late">{words.states.empty}</p>
{/if}

<ul class="watched">
	{#each rows as { id, of, listed, said } (id)}
		<li data-watch={id}>
			<div class="what">
				<h2><a href="/data/watch/{id}">{of.name}</a></h2>
				<p>{of.question}</p>
			</div>
			{#if listed && said}
				<p class="value"><b>{said.value}</b> <span>{said.unit}</span></p>
				<div class="said">
					<p>{sentences(listed)[0]}</p>
					<p class="until">{until(listed)}</p>
				</div>
			{:else}
				<p class="value wait" aria-busy={asked.phase === 'asking'}>
					{#if asked.phase === 'failed'}
						{words.states.failed}
						<button type="button" onclick={() => attempt++}>{words.states.retry}</button>
					{:else if asked.phase === 'asking'}
						{words.states.loading}
					{/if}
				</p>
			{/if}
			<div class="drawing">
				{#if listed}
					<Drawing {listed} grid={grids[id] ?? null} />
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
	/* Five named lines need the whole width of a phone. */
	@media (max-width: 899px) {
		li[data-watch='seas'] {
			grid-template:
				'what'
				'value'
				'said'
				'drawing' auto / minmax(0, 1fr);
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
