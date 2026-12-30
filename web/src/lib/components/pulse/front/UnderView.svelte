<!-- The Pacific cut open along the Equator: one month large, and a small picture of each. -->
<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import type { EvidenceRecord } from '#lib/api.ts';
	import { under as words } from '#lib/strings/pulse-under.ts';
	import {
		across,
		dated,
		down,
		late,
		lead,
		longitude,
		named,
		shortMonth,
		WARM_FROM,
		type Line,
		type UnderData
	} from './under.ts';
	import { cssColour, cut } from './underPaint.ts';

	let {
		data,
		frames,
		evidence
	}: { data: UnderData; frames: Uint8Array; evidence: EvidenceRecord } = $props();

	const DEPTHS = [50, 100, 200, 300];
	const PLACES = [160, 180, 210, 240, 268];
	const KEY = [-4, 0, 4, 7, 10];
	const STEP_MS = 900;
	const BIG = [1160, 400] as const;
	const SMALL = [232, 116] as const;

	let chosen = $state(untrack(() => data.months.length - 1));
	let playing = $state(false);
	// Known in the browser only; until then nothing offers to move.
	let mayMove = $state(false);
	let now = $state(0);
	const newest = $derived(data.months.at(-1)!.month);

	const shown = $derived(data.months[chosen]);
	const one = $derived(named(shown));
	const rows = $derived(data.months.map((m) => ({ month: m.month, point: named(m).point })));
	const at = $derived(one.point);
	// Whether the month has water far enough from its usual to be worth a dot.
	const marked = $derived(Math.abs(at[2]) >= WARM_FROM);
	const east = $derived(at[0] > 235);
	const said = $derived(one.said);

	const path = (line: Line) =>
		line
			.map(
				([lon, depth], i) =>
					`${i ? 'L' : 'M'}${Math.max(0, Math.min(100, across(lon))).toFixed(2)} ${down(depth).toFixed(2)}`
			)
			.join('');

	const paint = (month: number, size: readonly [number, number]) => (canvas: HTMLCanvasElement) => {
		const cells = data.grid.depth.length * data.grid.lon.length;
		const frame = frames.subarray(month * cells, (month + 1) * cells);
		canvas
			.getContext('2d')!
			.putImageData(new ImageData(cut(frame, data.grid, ...size), ...size), 0, 0);
	};

	onMount(() => {
		now = Date.now();
		const still = matchMedia('(prefers-reduced-motion: reduce)');
		const read = () => {
			mayMove = !still.matches;
			if (still.matches) playing = false;
		};
		read();
		still.addEventListener('change', read);
		return () => still.removeEventListener('change', read);
	});

	$effect(() => {
		if (!playing) return;
		const timer = setInterval(() => {
			chosen += 1;
			if (chosen >= data.months.length - 1) playing = false;
		}, STEP_MS);
		return () => clearInterval(timer);
	});

	function play() {
		if (playing) {
			playing = false;
			return;
		}
		chosen = 0;
		playing = data.months.length > 1;
	}
</script>

<p class="lead">{lead(data)}</p>
{#if now > 0 && late(newest, now)}<p class="late">{words.late(dated(newest))}</p>{/if}

<figure role="img" aria-label={words.alt(dated(shown.month), said, marked ? longitude(at[0]) : '')}>
	<div class="picture">
		<canvas {@attach paint(chosen, BIG)} width={BIG[0]} height={BIG[1]}></canvas>
		<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
			{#each DEPTHS as depth (depth)}<path class="rule" d="M0 {down(depth)}H100" />{/each}
			<path class="usual" d={path(shown.usual)} />
			<path class="now" d={path(shown.now)} />
			{#each PLACES as lon (lon)}<path class="tick" d="M{across(lon)} 0v2" />{/each}
		</svg>
		<span class="surface">{words.surface}</span>
		{#each DEPTHS as depth (depth)}
			<span class="depth" style:top="{down(depth)}%">{depth} m</span>
		{/each}
		{#each PLACES as lon, i (lon)}
			<span class={['place', { thin: i % 2 === 1, first: i === 0 }]} style:left="{across(lon)}%"
				>{words.places[i]}</span
			>
		{/each}
		{#if marked}
			<i class="dot" style:left="{across(at[0])}%" style:top="{down(at[1])}%"></i>
		{/if}
		<b class="month">{dated(shown.month)}</b>
	</div>
	<!-- Over the picture on a wide screen, under it on a phone. -->
	<span
		class={['said', { east, none: !marked }]}
		style:--x="{across(at[0])}%"
		style:--y="{down(at[1])}%">{said}</span
	>
</figure>
<div class="under-key">
	<span class="end">{words.ends[0]}</span>
	<span class="key">
		{#each KEY as value, i (value)}
			<span><i style:background={cssColour(value)}></i>{words.key[i]}</span>
		{/each}
		<span><i class="line"></i>{words.keyLines.now}</span>
		<span><i class="line dashed"></i>{words.keyLines.usual}</span>
	</span>
	<span class="end">{words.ends[1]}</span>
</div>

{#if mayMove}
	<button type="button" class="play" onclick={play}>{playing ? words.stop : words.play}</button>
{/if}
<div class="film" role="group" aria-label={words.months}>
	{#each data.months as one, k (one.month)}
		<button
			type="button"
			aria-pressed={k === chosen}
			aria-label={dated(one.month)}
			onclick={() => {
				playing = false;
				chosen = k;
			}}
		>
			<canvas {@attach paint(k, SMALL)} width={SMALL[0]} height={SMALL[1]}></canvas>
			<span>{shortMonth(data.months, k)}</span>
		</button>
	{/each}
</div>
<p class="src">{words.source(...data.baseline)}</p>
<p class="src credit">
	<a href="https://doi.org/{evidence.dataset_doi}">{evidence.credit_text}</a>
</p>
<p class="src">{words.noaa} <a href={words.noaaAddress}>{words.noaaLink}</a>.</p>

<!-- What a screen reader hears when a month is chosen; not while they play. -->
<p class="vh" aria-live="polite">{playing ? '' : `${dated(shown.month)}: ${said}`}</p>

<div class="vh">
	<table>
		<caption>{words.table}</caption>
		<thead>
			<tr>
				{#each words.columns as column (column)}<th scope="col">{column}</th>{/each}
			</tr>
		</thead>
		<tbody>
			{#each rows as { month, point: [lon, depth, value] } (month)}
				<tr>
					<th scope="row">{dated(month)}</th>
					<td>{value.toFixed(1)}</td>
					<td>{depth.toFixed(0)}</td>
					<td>{longitude(lon)}</td>
				</tr>
			{/each}
		</tbody>
	</table>
</div>

<style>
	.lead {
		max-inline-size: 84ch;
		margin: 14px 0 18px;
		color: var(--muted);
	}
	figure {
		position: relative;
		margin: 0;
	}
	.picture {
		position: relative;
		block-size: 400px;
		overflow: hidden;
		border-radius: 4px;
	}
	.picture canvas,
	svg {
		position: absolute;
		inset: 0;
		display: block;
		inline-size: 100%;
		block-size: 100%;
	}
	path {
		fill: none;
		vector-effect: non-scaling-stroke;
	}
	.rule {
		stroke: rgb(207 230 239 / 0.13);
	}
	.usual {
		stroke: rgb(232 244 250 / 0.8);
		stroke-width: 1.6;
		stroke-dasharray: 3 6;
	}
	.now {
		stroke: #fff;
		stroke-width: 2.6;
	}
	.tick {
		stroke: rgb(255 255 255 / 0.7);
	}
	.late {
		margin: -8px 0 14px;
		color: var(--muted);
		font-size: 0.86rem;
	}
	.surface {
		top: 3px;
		left: 12px;
		color: #d5e4ec;
		font-size: 0.75rem;
	}
	.picture span,
	.said,
	.month {
		position: absolute;
		text-shadow:
			0 0 4px #050b14,
			0 0 8px #050b14;
		white-space: nowrap;
	}
	.depth {
		left: 12px;
		transform: translateY(-100%);
		color: #d5e4ec;
		font-size: 0.75rem;
	}
	.place {
		top: 10px;
		transform: translateX(-50%);
		color: #d5e4ec;
		font-size: 0.75rem;
	}
	.dot {
		position: absolute;
		inline-size: 10px;
		block-size: 10px;
		margin: -5px 0 0 -5px;
		border-radius: 50%;
		background: #fff;
	}
	.said {
		left: var(--x);
		top: var(--y);
		transform: translate(13px, -50%);
		color: #fff;
		font-size: 0.95rem;
	}
	.said.east {
		transform: translate(calc(-100% - 13px), -50%);
	}
	.said.none {
		left: 50%;
		top: 50%;
		transform: translate(-50%, -50%);
	}
	.month {
		right: 12px;
		bottom: 8px;
		color: #fff;
		font-size: 1.6rem;
		font-weight: 300;
	}
	.under-key {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 6px 20px;
		margin: 8px 0 18px;
		color: #dbe8ee;
		font-size: 0.9rem;
	}
	.key {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 20px;
	}
	.key i {
		display: inline-block;
		inline-size: 11px;
		block-size: 11px;
		margin-inline-end: 7px;
		border: 1px solid rgb(255 255 255 / 0.18);
		border-radius: 3px;
	}
	.key i.line {
		inline-size: 20px;
		block-size: 0;
		margin-block-end: 3px;
		border: 0;
		border-block-start: 2.6px solid #fff;
		border-radius: 0;
	}
	.key i.dashed {
		border-block-start: 2px dashed rgb(232 244 250 / 0.8);
	}
	.film {
		display: grid;
		grid-template-columns: repeat(12, minmax(0, 1fr));
		gap: 8px;
	}
	.film button {
		padding: 0;
		border: 0;
		background: none;
		color: var(--muted);
		font: inherit;
		font-size: 0.88rem;
		text-align: start;
		cursor: pointer;
	}
	.film canvas {
		display: block;
		inline-size: 100%;
		block-size: 58px;
		border-radius: 3px;
		opacity: 0.86;
	}
	.film span {
		display: block;
		padding: 6px 0 4px;
	}
	.film [aria-pressed='true'] {
		color: #fff;
	}
	.film [aria-pressed='true'] canvas {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
		opacity: 1;
	}
	.play {
		display: block;
		inline-size: auto;
		min-block-size: 44px;
		white-space: nowrap;
		padding: 0;
		border: 0;
		background: none;
		color: var(--muted);
		font: inherit;
		font-size: 0.9rem;
		text-decoration: underline;
		text-underline-offset: 3px;
		cursor: pointer;
	}
	button:focus-visible,
	a:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}
	.src {
		margin: 10px 0 0;
		color: var(--muted);
		font-size: 0.8rem;
		overflow-wrap: anywhere;
	}
	/* 44px to press, the line standing where it did. */
	.credit a {
		display: inline-block;
		margin-block: -13px;
		padding-block: 13px;
		color: inherit;
	}
	@media (max-width: 599px) {
		.picture {
			block-size: 260px;
		}
		/* The word for the surface has this corner. */
		.picture .first {
			display: none;
		}
		/* Below its rule, so that large text keeps clear of the names along the top. */
		.depth {
			transform: none;
			line-height: 1.2;
		}
		.picture .place:last-of-type {
			transform: translateX(-85%);
		}
		.picture .thin {
			display: none;
		}
		.month {
			font-size: 1.15rem;
		}
		.said,
		.said.east,
		.said.none {
			position: static;
			display: block;
			padding-block: 8px;
			transform: none;
			white-space: normal;
		}
		/* The value names the white dot on the picture. */
		.said:not(.none)::before {
			content: '';
			display: inline-block;
			inline-size: 10px;
			block-size: 10px;
			margin-inline-end: 8px;
			border-radius: 50%;
			background: #fff;
		}
		.under-key .key {
			order: 3;
			inline-size: 100%;
			gap: 4px 12px;
			font-size: 0.82rem;
		}
		.film {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}
	/* The cut stays in view while a month is chosen under it, where the screen has the height. */
	@media (max-width: 599px) and (min-height: 600px) {
		figure {
			position: sticky;
			inset-block-start: 0;
			z-index: 2;
			background: var(--bg);
		}
		.film button,
		.play {
			scroll-margin-block-start: 300px;
		}
	}
</style>
