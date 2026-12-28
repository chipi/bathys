<script lang="ts">
	import {
		datasetName,
		type CoastFigureKey,
		type EvidenceRecord,
		type TodayFigure
	} from '#lib/api.ts';
	import { live as words } from '#lib/strings/index.ts';
	import type { Asked } from './ask.ts';
	import { degrees, percent, shortDay, wholeNumber, years } from './format.ts';
	import StateMark from './StateMark.svelte';

	interface Props {
		phase: Asked<unknown>['phase'];
		label: string;
		figure?: TodayFigure;
		evidence?: EvidenceRecord[];
		// What the prerendered page names as the source, where the surface knows it beforehand.
		source?: string;
		// Where the label does not already name the period an anomaly is measured against.
		baseline?: boolean;
		// The area a mean is over, where the label does not name it.
		band?: string;
		onretry?: () => void;
	}

	let {
		phase,
		label,
		figure,
		evidence = [],
		source,
		baseline = false,
		band,
		onretry
	}: Props = $props();

	const id = $props.id();

	const shown = $derived.by(() => {
		if (!figure || figure.value === null || figure.as_of === null) return null;
		if (figure.state === 'unavailable') return null;
		const records = figure.evidence_id.flatMap(
			(wanted) => evidence.find((record) => record.id === wanted) ?? []
		);
		// A value without its evidence record is not shown (TA §contracts/evidence-record).
		if (records[0]?.id !== figure.evidence_id[0]) return null;
		const share = figure.key === 'heatwave_area_share';
		const anomaly = !share && figure.baseline !== null;
		const coast: readonly string[] | undefined = words.coasts[figure.key as CoastFigureKey];
		// The records are the value's day and, where there is a change, the day a week before.
		const days = [0, 7].map((back) =>
			shortDay(new Date(Date.parse(`${figure.as_of}T00:00:00Z`) - back * 86_400_000).toISOString())
		);
		const count = figure.unit === 'floats';
		return {
			state: figure.state,
			share,
			value: count
				? wholeNumber(figure.value)
				: share
					? percent(figure.value)
					: degrees(figure.value, 1, anomaly),
			day: days[0],
			delta:
				figure.delta === null
					? null
					: share
						? words.points(percent(figure.delta).replace('%', ''))
						: words.week(degrees(figure.delta, 2, true)),
			error: figure.err === null ? null : words.error(degrees(figure.err, 2, false)),
			against:
				figure.baseline === null
					? null
					: (coast ? words.againstNoaa : words.against)(years(figure.baseline)),
			coast,
			// What is said of the value itself, in place of the global band's words.
			said: coast ?? (count ? words.floats(days[0]) : undefined),
			preliminary: coast !== undefined && records[0].product_state === 'preliminary',
			source: records[0],
			records: records.map((record, at) => ({ ...record, day: days[at] }))
		};
	});
</script>

{#if phase === 'before'}
	<span class="stamp"
		><StateMark state="unavailable" />{#if source}
			{source}{/if}</span
	>
{:else if phase === 'asking'}
	<span class="stamp wait" aria-busy="true">{words.loading}</span>
{:else if phase === 'failed'}
	<span class="stamp"><StateMark state="unavailable" /> {words.failed}</span>
	{#if onretry}
		<button type="button" class="retry" onclick={onretry}>{words.retry}</button>
	{/if}
{:else if !shown}
	<span class="stamp"
		><StateMark state="unavailable" /> {figure ? words.noValue : words.notServed}</span
	>
{:else}
	<span class="value">
		<span class="fig num">{shown.value}</span>
		<button type="button" class="ev" popovertarget={id} aria-label={words.evidence(label)}></button>
	</span>
	{#if shown.delta}<span class="stamp change">{shown.delta}</span>{/if}
	<span class="stamp">
		<StateMark state={shown.state} />
		{words.asOf(shown.day)}{shown.preliminary ? ` · ${words.preliminary}` : ''}{baseline &&
		shown.against
			? ` · ${shown.against}`
			: ''}
		·
		<button type="button" class="src" popovertarget={id} data-dataset={shown.source.dataset_id}
			>{datasetName(shown.source)}</button
		>
	</span>
	{#if band}<span class="stamp">{band}</span>{/if}
	{#each shown.said ?? [] as said (said)}<span class="stamp">{said}</span>{/each}
	<div class="drawer open" popover="auto" {id} role="dialog" aria-label={words.drawer}>
		<div class="drawer-in">
			<button
				type="button"
				class="drawer-close"
				popovertarget={id}
				popovertargetaction="hide"
				aria-label={words.close}
			>
				<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
			</button>
			<h2 class="drawer-title">{words.drawer}</h2>
			<ol class="chain">
				<li>
					<span class="chain-k">{words.claim}</span>
					<span class="chain-v"
						>{label}: {shown.value}. {shown.said
							? ''
							: shown.share
								? words.shareArea
								: words.area}</span
					>
					{#each shown.said ?? [] as said (said)}
						<span class="chain-v">{said}</span>
					{/each}
					{#if shown.coast && shown.against}
						<span class="chain-v">{shown.against}</span>
					{/if}
					{#if shown.share}
						<span class="chain-v">{words.shareMade(years(figure!.baseline ?? ''))}</span>
					{/if}
				</li>
				<li>
					<span class="chain-k">{words.observed}</span>
					{#each shown.records as record (record.id)}
						<span class="chain-v mono">
							{record.dataset_id}
							{record.dataset_version} · {record.variables.join(', ')} · {record.day}
							{#if record.product_state === 'preliminary'}
								· {words.preliminary}
							{:else if record.product_state === 'final'}
								· {words.final}
							{/if}
						</span>
					{/each}
					{#if shown.error}<span class="chain-v error">{shown.error}</span>{/if}
				</li>
				<li>
					<span class="chain-k">{words.source}</span>
					<span class="chain-v">{shown.source.credit_text}</span>
					<span class="chain-v">{words.licence(shown.source.licence)}</span>
					{#each shown.records as record (record.id)}
						<a href={record.source_url} target="_blank" rel="noopener"
							>{words.provider}: {record.file_name}</a
						>
					{/each}
				</li>
			</ol>
		</div>
	</div>
{/if}

<style>
	.wait {
		min-block-size: 1.5em;
	}
	.value {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
		flex-basis: 100%;
	}
	/* A narrow column drops the mark under the value rather than breaking the unit off it. */
	.fig {
		white-space: nowrap;
	}
	.change {
		flex-basis: 100%;
	}
	.retry {
		justify-self: start;
		min-block-size: 44px;
		padding: 0 14px;
		font: 0.9rem var(--text-font);
		color: var(--ink);
		background: none;
		border: 1px solid var(--rule);
		border-radius: var(--radius-ctl, 10px);
		cursor: pointer;
	}
	.ev,
	.src {
		position: relative;
	}
	/* The dataset's short name; a press opens its citation and licence in the drawer (UXS-003). */
	.src {
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
		text-align: start;
		text-decoration: underline;
		text-underline-offset: 0.22em;
		overflow-wrap: anywhere;
		cursor: pointer;
	}
	.src::after {
		content: '';
		position: absolute;
		inset: -12px 0;
	}
	/* The mark is 24px; a finger gets 44px. */
	.ev::after {
		content: '';
		position: absolute;
		inset: -10px;
	}
	.drawer {
		margin: 0;
		padding: 0;
		border: 0;
		width: auto;
		height: auto;
		background: none;
		overflow: visible;
		font: 400 1rem/1.5 var(--text-font);
		text-align: start;
		white-space: normal;
		overflow-wrap: anywhere;
	}
	@media (max-width: 899px) {
		.drawer {
			inset: auto 0 0 0;
		}
	}
	@media (min-width: 900px) {
		.drawer {
			inset: 0 0 0 auto;
			width: 420px;
		}
	}
	.drawer-close {
		display: grid;
		place-items: center;
	}
	.chain-v,
	.chain a {
		display: block;
		font-weight: 400;
		margin-block-end: 6px;
		color: var(--ink);
	}
</style>
