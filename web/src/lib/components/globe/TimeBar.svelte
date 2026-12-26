<!-- The day of the drawn layer: one slider over the held days, with steps by day and by month, and
     the date itself as a way to any other. Nothing is drawn while no layer is on. -->
<script lang="ts">
	import { untrack } from 'svelte';
	import StateMark from '#lib/components/ui/StateMark.svelte';
	import { shortDay } from '#lib/components/ui/format.ts';
	import { dayNumber, gaps, isoDay, month, nearest, step, type Held } from '#lib/globe/days.ts';
	import { globe, live } from '#lib/strings/index.ts';

	// `date` is the day asked for; null is the newest held.
	let {
		held,
		date,
		onpick,
		onretry
	}: {
		held: Held;
		date: string | null;
		onpick: (date: string | null) => void;
		onretry: () => void;
	} = $props();

	const words = globe.time;
	// A slider dragged or a key held asks once, for where it comes to rest.
	const REST_MS = 250;

	let pending = $state<string | null>(null);
	let timer: ReturnType<typeof setTimeout> | undefined;

	const days = $derived(held.phase === 'held' ? held.days : []);
	const first = $derived(days.length ? dayNumber(days[0]) : 0);
	const span = $derived(days.length ? dayNumber(days.at(-1)!) - first : 0);
	const shown = $derived(pending ?? date ?? days.at(-1) ?? '');

	function go(day: string | null) {
		if (!day) return;
		pending = day;
		clearTimeout(timer);
		timer = setTimeout(() => {
			pending = null;
			onpick(day === days.at(-1) ? null : day);
		}, REST_MS);
	}

	$effect(() => {
		void held.phase;
		return () => {
			clearTimeout(timer);
			untrack(() => (pending = null));
		};
	});

	function keys(e: KeyboardEvent) {
		const to: Record<string, () => string | null> = {
			ArrowLeft: () => step(days, shown, -1),
			ArrowDown: () => step(days, shown, -1),
			ArrowRight: () => step(days, shown, 1),
			ArrowUp: () => step(days, shown, 1),
			PageDown: () => month(days, shown, -1),
			PageUp: () => month(days, shown, 1),
			Home: () => days[0],
			End: () => days.at(-1)!
		};
		if (!to[e.key] || e.ctrlKey || e.metaKey || e.altKey) return;
		e.preventDefault();
		go(to[e.key]());
	}

	function drag(input: HTMLInputElement) {
		const day = nearest(days, isoDay(first + Number(input.value)));
		// The handle never rests in a gap.
		input.value = String(dayNumber(day) - first);
		go(day);
	}
</script>

{#snippet button(name: string, mark: string, to: string | null)}
	<button
		type="button"
		class="move"
		aria-label={name}
		title={name}
		disabled={!to || to === shown}
		onclick={() => go(to)}>{mark}</button
	>
{/snippet}

{#if held.phase === 'asking'}
	<p class="said stamp" aria-busy="true">{live.loading}</p>
{:else if held.phase === 'failed' || held.phase === 'notServed'}
	<p class="said stamp">
		<StateMark state="unavailable" />
		{live[held.phase]}
		{#if held.phase === 'failed'}
			<button type="button" class="retry" onclick={onretry}>{live.retry}</button>
		{/if}
	</p>
{:else if held.phase === 'held'}
	<div class="timebar" role="group" aria-label={words.bar}>
		<div class="steps">
			{@render button(words.monthBack, '«', month(days, shown, -1))}
			{@render button(words.back, '‹', step(days, shown, -1))}
			<span class="date mono">
				<span aria-hidden="true">{shortDay(shown)}</span>
				<input
					type="date"
					aria-label={words.choose}
					min={days[0]}
					max={days.at(-1)}
					value={shown}
					onclick={(e) => e.currentTarget.showPicker?.()}
					onchange={(e) => e.currentTarget.value && go(nearest(days, e.currentTarget.value))}
				/>
			</span>
			{@render button(words.forward, '›', step(days, shown, 1))}
			{@render button(words.monthForward, '»', month(days, shown, 1))}
			{@render button(words.latest, words.latestMark, days.at(-1)!)}
		</div>
		<div class="track">
			{#each gaps(days) as { from, to } (from)}
				<span
					class="gap"
					style:left="{((from - 0.5) / span) * 100}%"
					style:width="{((to - from + 1) / span) * 100}%"
				></span>
			{/each}
			<input
				type="range"
				aria-label={words.label}
				aria-valuetext={shortDay(shown)}
				min="0"
				max={span}
				value={dayNumber(shown) - first}
				oninput={(e) => drag(e.currentTarget)}
				onkeydown={keys}
			/>
		</div>
	</div>
{/if}

<style>
	.said {
		display: flex;
		justify-content: center;
		align-items: center;
		gap: 8px;
		margin: 0;
		min-height: 44px;
	}
	.timebar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0 12px;
		width: 100%;
		max-width: 56rem;
		margin-inline: auto;
	}
	.steps {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 2px;
	}
	.move,
	.retry {
		min-width: 40px;
		min-height: 40px;
		padding: 0 8px;
		font: 1.1rem var(--text-font);
		color: var(--ink);
		background: none;
		border: 0;
		border-radius: var(--radius-ctl, 999px);
		cursor: pointer;
	}
	.retry {
		font-size: 0.9rem;
		border: 1px solid var(--rule);
	}
	.move:last-child {
		font-size: 0.8rem;
	}
	.move:disabled {
		opacity: 0.35;
		cursor: default;
	}
	.date {
		position: relative;
		display: grid;
		place-items: center;
		min-width: 12ch;
		min-height: 40px;
		font-size: 0.85rem;
		border: 1px solid var(--rule);
		border-radius: var(--radius-ctl, 999px);
	}
	/* The native picker, under the date in our own format. */
	.date input {
		position: absolute;
		inset: 0;
		width: 100%;
		opacity: 0;
		cursor: pointer;
	}
	.date:focus-within {
		outline: 2px solid var(--accent);
		outline-offset: 3px;
	}
	.track {
		position: relative;
		flex: 1 1 14rem;
		display: flex;
	}
	.track input {
		width: 100%;
		min-height: 40px;
		margin: 0;
		accent-color: var(--accent);
	}
	.gap {
		position: absolute;
		inset-block-start: 4px;
		height: 6px;
		min-width: 2px;
		background: var(--muted);
		opacity: 0.6;
		pointer-events: none;
	}
	@media (max-width: 899px) {
		/* The narrowest screens cannot hold the six in one line at 44px each. */
		.steps {
			flex-wrap: wrap;
		}
		.move,
		.retry {
			min-width: 44px;
			min-height: 44px;
		}
		.date {
			min-height: 46px;
		}
		.track {
			flex-basis: 100%;
		}
		.track input {
			min-height: 44px;
		}
	}
</style>
