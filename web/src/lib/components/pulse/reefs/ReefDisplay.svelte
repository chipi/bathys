<!-- The display on the map: a sea anemone with a tentacle for each reef, round the oceans from west
to east, over the count of reefs at eight heat weeks or more in each year. -->
<script lang="ts">
	import { reefs as words } from '#lib/strings/pulse-reefs.ts';
	import Reader from '../chart/Reader.svelte';
	import { shortDay } from '../front/front.ts';
	import { curve } from '../ice/draw.ts';
	import { colour } from './paint.ts';
	import {
		atLeast,
		BLEACHING,
		byHeat,
		DYING,
		inSentence,
		lately,
		mostYear,
		perYear,
		step,
		told,
		westToEast,
		worstYear,
		yearOf,
		type ReefData
	} from './reefs.ts';

	let { data }: { data: ReefData } = $props();

	const VIEWS = ['all', 'pacific', 'indian', 'atlantic'] as const;
	let view = $state<(typeof VIEWS)[number]>('all');

	function key(event: KeyboardEvent, k: number) {
		const n = VIEWS.length;
		const to = { ArrowRight: (k + 1) % n, ArrowLeft: (k + n - 1) % n, Home: 0, End: n - 1 }[
			event.key
		];
		if (to === undefined) return;
		event.preventDefault();
		view = VIEWS[to];
		(event.currentTarget as HTMLElement).parentElement!.querySelectorAll('button')[to].focus();
	}

	const year = $derived(yearOf(data));
	const chosen = $derived(data.reefs.filter((r) => view === 'all' || r.ocean === view));
	const day = $derived(shortDay(data.shown));

	// A tentacle's length grows with the root of the weeks, so that the low values show.
	const reach = (weeks: number) => 32 + Math.sqrt(Math.min(weeks, 26)) * 17.4;
	function tentacle(angle: number, length: number, wide: number): string {
		const [c, s] = [Math.cos(angle), Math.sin(angle)];
		const at = (r: number, o: number) =>
			`${(r * s + o * c).toFixed(1)} ${(-r * c + o * s).toFixed(1)}`;
		const mid = 28 + (length - 28) * 0.5;
		return `M${at(28, -wide)}C${at(mid, -wide * 0.95)} ${at(length - 3, -wide * 0.9)} ${at(length, 0)}C${at(length - 3, wide * 0.9)} ${at(mid, wide * 0.95)} ${at(28, wide)}Z`;
	}
	const ring = $derived(
		westToEast(chosen).map((reef, i, all) => {
			const angle = ((i + 0.5) / all.length) * 2 * Math.PI;
			const most = lately(data, reef);
			return {
				id: reef.id,
				said: told(data, reef, day),
				most: tentacle(angle, reach(most) + 1, 4.6),
				now: tentacle(angle, reach(reef.now) + 1, 4.6),
				pale: colour(most),
				full: reef.now >= BLEACHING ? colour(reef.now + 3) : '#a5f1ea'
			};
		})
	);

	// The tentacles: one stop of the keyboard, walked with the arrows.
	let stop = $state(0);
	let pointed = $state<string | null>(null);
	const line = $derived(ring.find((one) => one.id === pointed)?.said ?? '');
	function walk(event: KeyboardEvent, k: number) {
		const to = step(event.key, k, ring.length);
		if (to === undefined) return;
		event.preventDefault();
		stop = to;
		const all = (event.currentTarget as SVGElement).parentElement!.querySelectorAll('.arm');
		(all[to] as SVGElement).focus();
	}

	// The drawing in words, with the longest of each kind of tentacle.
	const alt = $derived.by(() => {
		const top = [...chosen].sort(byHeat)[0];
		const most = [...chosen].sort((a, b) => lately(data, b) - lately(data, a))[0];
		return words.anemone.alt(
			chosen.length,
			atLeast(chosen, DYING).length,
			day,
			mostYear(data),
			`${inSentence(top)} at ${top.now.toFixed(1)}`,
			`${inSentence(most)} at ${lately(data, most).toFixed(1)}`
		);
	});

	// The count of each whole year.
	const counts = $derived(perYear(chosen).slice(0, -1));
	const worst = $derived(
		worstYear({ ...data, reefs: chosen.map((r) => ({ ...r, years: r.years.slice(0, -1) })) })
	);
	const points = $derived(
		counts.map((count, i): [number, number] => [
			2 + (i / Math.max(1, counts.length - 1)) * 316,
			90 - (count / Math.max(1, worst.count)) * 70
		])
	);
	const curved = $derived(curve(points));
	const peak = $derived(points[worst.year - data.first]);
</script>

<div class="pf-display">
	<div class="tabs" role="tablist" aria-label={words.views.name}>
		{#each VIEWS as one, k (one)}
			<button
				type="button"
				role="tab"
				id="pr-view-{one}"
				aria-selected={view === one}
				aria-controls="pr-panel"
				tabindex={view === one ? 0 : -1}
				onclick={() => (view = one)}
				onkeydown={(event) => key(event, k)}>{words.views[one]}</button
			>
		{/each}
	</div>
	<div id="pr-panel" role="tabpanel" aria-labelledby="pr-view-{view}">
		<div class="anemone">
			<svg viewBox="-163 -128 326 252" role="group" aria-label={alt}>
				{#each [4, 8, 16] as weeks (weeks)}
					<circle class="guide" r={reach(weeks)} />
					<text class="tk mid" x="0" y={-reach(weeks) - 3}>{weeks}</text>
				{/each}
				{#each ring as one, k (one.id)}
					<g
						class="arm"
						role="button"
						tabindex={k === Math.min(stop, ring.length - 1) ? 0 : -1}
						aria-label={one.said}
						onfocus={() => ((stop = k), (pointed = one.id))}
						onblur={() => (pointed = null)}
						onpointerenter={() => (pointed = one.id)}
						onpointerleave={() => (pointed = null)}
						onclick={() => (pointed = one.id)}
						onkeydown={(event) => walk(event, k)}
					>
						<path class="pale" d={one.most} fill={one.pale} />
						<path d={one.now} fill={one.full} />
					</g>
				{/each}
				<circle class="heart" r="25" />
				<text class="count mid" y="1">{chosen.length}</text>
				<text class="tk mid" y="14">{words.anemone.reefs}</text>
			</svg>
			<!-- Over the drawing's foot, so that naming a tentacle moves nothing. -->
			{#if line}<p class="pointed" aria-hidden="true">{line}</p>{/if}
		</div>
		<p class="cap">{words.anemone.caption(day, mostYear(data))}</p>
		<h2>{words.curve.title}</h2>
		<Reader
			label={words.read.curve}
			count={counts.length}
			place={(i) => ({ x: points[i][0] / 326 })}
			find={(f) => Math.round(Math.min(1, Math.max(0, (f * 326 - 2) / 316)) * (counts.length - 1))}
			say={(i) => [words.read.count(String(data.first + i), counts[i])]}
			rows={1}
		>
			<svg
				viewBox="0 0 326 108"
				role="img"
				aria-label={words.curve.alt(data.first, year - 1, worst.count, worst.year)}
			>
				<defs>
					<linearGradient id="pr-curve" x2="1">
						<stop stop-color="#f09878" stop-opacity="0.25" />
						<stop offset="1" stop-color="#ce3072" stop-opacity="0.75" />
					</linearGradient>
				</defs>
				<path d="{curved}L318 90H2Z" fill="url(#pr-curve)" />
				<path class="edge" d={curved} />
				{#if worst.count && peak}
					<circle class="dot" cx={peak[0]} cy={peak[1]} r="4" />
					<text
						class={['ca', { end: peak[0] > 110 }]}
						x={peak[0] > 110 ? peak[0] - 9 : peak[0] + 9}
						y={peak[1] + 4}>{words.curve.most(worst.count, worst.year)}</text
					>
				{/if}
				<text class="tk" x="2" y="105">{data.first}</text>
				<text class="tk end" x="318" y="105">{words.curve.last(year - 1)}</text>
			</svg>
		</Reader>
	</div>
</div>

<style>
	.pf-display {
		padding: 8px 22px 12px;
		border: 1px solid rgb(200 245 250 / 0.34);
		border-radius: 14px;
		background: rgb(6 52 86 / 0.74);
		backdrop-filter: blur(18px) saturate(1.1);
	}
	/* Words in a drawing keep a ground of their own under them. */
	text {
		paint-order: stroke;
		stroke: rgb(6 52 86 / 0.85);
		stroke-width: 3px;
	}
	.tabs {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 12px;
		margin-block-end: 6px;
	}
	button {
		min-block-size: 44px;
		min-inline-size: 44px;
		padding: 4px 0;
		border: 0;
		border-block-end: 2px solid transparent;
		background: none;
		color: #c4d5dc;
		font: inherit;
		font-size: 0.9rem;
		white-space: nowrap;
		cursor: pointer;
	}
	button:hover {
		color: var(--accent);
	}
	button[aria-selected='true'] {
		color: #fff;
		border-block-end-color: var(--accent);
	}
	button:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}
	svg {
		display: block;
		inline-size: 100%;
	}
	/* A light outline keeps the pale tentacles clear of the plate. */
	.pale {
		fill-opacity: 0.42;
		stroke: rgb(233 246 250 / 0.75);
		stroke-width: 0.8;
	}
	.arm {
		cursor: pointer;
		outline: none;
	}
	.arm:hover path,
	.arm:focus-visible path {
		stroke: var(--accent);
		stroke-width: 1.6;
	}
	.anemone {
		position: relative;
	}
	.pointed {
		position: absolute;
		inset-inline: 0;
		inset-block-end: 0;
		margin: 0;
		padding: 4px 8px;
		border-radius: 8px;
		background: rgb(6 40 66 / 0.94);
		color: #fff;
		font-size: 0.8rem;
		line-height: 1.4;
	}
	.cap {
		margin: 4px 0 8px;
		color: #d3e8f1;
		font-size: 0.84rem;
		line-height: 1.4;
	}
	h2 {
		margin: 6px 0 4px;
		padding-block-start: 11px;
		border-block-start: 1px solid rgb(170 215 235 / 0.16);
		color: #dbe8ee;
		font-size: 0.86rem;
		font-weight: 500;
	}
	.tk {
		fill: #d9eef6;
		font-size: 11.5px;
	}
	.ca {
		fill: #fff;
		font-size: 14px;
	}
	.count {
		fill: #fff;
		font-size: 21px;
		font-weight: 300;
	}
	.mid {
		text-anchor: middle;
	}
	.end {
		text-anchor: end;
	}
	.guide {
		fill: none;
		stroke: rgb(207 230 239 / 0.16);
		stroke-dasharray: 2 4;
	}
	.heart {
		fill: #0d5f8a;
	}
	.edge {
		fill: none;
		stroke: #ffc9b4;
		stroke-width: 1.8;
	}
	.dot {
		fill: #fff;
	}
</style>
