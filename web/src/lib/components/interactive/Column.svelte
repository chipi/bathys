<!-- How deep things go: one column of water travelled by scrolling (UXS-013). Every position is
worked out at build, so the whole column stands without scripts; scripts add the rail, the read-out,
the play and the steps. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import { interactive } from '#lib/strings/index.ts';
	import Drawn from './Drawn.svelte';
	import { depthAt, place, positionOf, type Laid } from './layout.ts';
	import Marks from './Marks.svelte';
	import { player, type Player } from './play.ts';
	import type { Band, ColumnView, Layout, Thing } from './types.ts';

	let { column: built }: { column: ColumnView } = $props();

	const words = interactive.column;
	const groups = ['animal', 'craft', 'place'] as const;

	let layout = $state<Layout>('narrow');
	// Set only where a label or a band stands taller than it was placed for: enlarged or spaced text.
	let relaid = $state.raw<{ layout: Layout; laid: Laid } | null>(null);

	const column = $derived.by((): ColumnView => {
		if (!relaid || relaid.layout !== layout) return built;
		const { laid } = relaid;
		return {
			...built,
			things: built.things.map((thing, k) => ({ ...thing, [layout]: laid.items[k] })),
			bands: built.bands.map((band, k) => ({ ...band, [layout]: laid.bands[k] })),
			[layout]: laid.stage
		};
	});

	// The things and the bands in one list, by depth, a band ahead of what is at its depth.
	const rows = $derived(
		[
			...column.bands.map((band, at) => ({
				depth: band.depth,
				rank: 0,
				at,
				band,
				thing: undefined
			})),
			...column.things.map((thing, at) => ({
				depth: thing.depth,
				rank: 1,
				at,
				thing,
				band: undefined
			}))
		].sort((a, b) => a.depth - b.depth || a.rank - b.rank) as {
			at: number;
			band?: Band;
			thing?: Thing;
		}[]
	);

	let col: HTMLElement;
	let live = $state(false);
	let still = $state(false);
	let playing = $state(false);
	let at = $state(0);
	let inWater = $state(false);
	let readline = $state(0);

	const stage = $derived(column[layout]);
	const floorY = $derived(stage.height);
	const depth = $derived.by(() => {
		const found = at >= floorY ? column.floorDepth : depthAt(at, stage.points);
		return found < 200 ? Math.round(found) : Math.min(column.floorDepth, Math.round(found / 5) * 5);
	});
	const bar = $derived.by(() => {
		const exact = 1 + depth / column.metresPerBar;
		return exact < 100 ? Math.round(exact) : Math.round(exact / 5) * 5;
	});
	const ticks = $derived(
		[0, 200, 1000, 4000, 6000]
			.filter((d) => d < column.floorDepth)
			.map((d) => ({ depth: d, y: positionOf(d, stage.points), text: interactive.number(d) }))
			.concat({ depth: column.floorDepth, y: floorY, text: words.floorTick })
	);

	let run: Player | undefined;
	let play: HTMLElement;
	let rail: HTMLInputElement;

	// To a control that can be pressed: under reduced motion the step up is off at the surface, and a
	// column that fits the screen has no step to take at all.
	function skip() {
		const control = play.querySelector<HTMLButtonElement>('button:not(:disabled)') ?? rail;
		// The controls are on the screen already: a scroll to them would move the figure, and with it
		// which step is off.
		control.focus({ preventScroll: true });
	}

	// Reads the real height of every label and band, and places the column again if one is taller
	// than the room it was given.
	function fit() {
		const nodes = [...col.querySelectorAll<HTMLElement>('li[data-row]')];
		const things = built.things.map((thing) => ({
			depth: thing.depth,
			height: thing[layout].height
		}));
		const bands = built.bands.map((band) => ({
			type: band.type,
			depth: band.depth,
			height: band[layout].height
		}));
		let taller = false;
		for (const node of nodes) {
			const [kind, index] = node.dataset.row!.split(' ');
			const box = (kind === 'thing' ? things : bands)[Number(index)];
			if (node.offsetHeight <= box.height) continue;
			box.height = node.offsetHeight;
			taller = true;
		}
		relaid = taller ? { layout, laid: place({ items: things, bands }, built.floorDepth) } : null;
		measure();
	}

	const middle = () => window.innerHeight / 2;
	const columnTop = () => col.getBoundingClientRect().top + window.scrollY;

	function measure() {
		const found = middle() - col.getBoundingClientRect().top;
		const { bottom } = col.getBoundingClientRect();
		at = Math.max(0, Math.min(floorY, found));
		// The floor's own block stands under the water: there the read-out stays at the floor.
		if (bottom < middle()) at = floorY;
		// A page that cannot scroll higher is at the surface, wherever the middle of the screen falls.
		if (window.scrollY <= 0) at = 0;
		inWater = found > 0 && found < floorY;
		readline = Math.max(0, col.getBoundingClientRect().left - 9);
	}

	function go(y: number, smooth = false) {
		window.scrollTo({
			top: columnTop() + y - middle(),
			behavior: smooth && !still ? 'smooth' : 'instant'
		});
		measure();
		at = Math.max(0, Math.min(floorY, y));
	}

	function key(event: KeyboardEvent) {
		const step = depth < 200 ? 20 : depth < 1000 ? 50 : depth < 4000 ? 200 : 500;
		let to: number;
		if (event.key === 'ArrowDown' || event.key === 'ArrowRight') to = depth + step;
		else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') to = depth - step;
		else if (event.key === 'PageDown') {
			to = ticks.find((tick) => tick.depth > depth + 5)?.depth ?? column.floorDepth;
		} else if (event.key === 'PageUp') {
			to = ticks.findLast((tick) => tick.depth < depth - 5)?.depth ?? 0;
		} else if (event.key === 'Home') to = 0;
		else if (event.key === 'End') to = column.floorDepth;
		else return;
		event.preventDefault();
		to = Math.max(0, Math.min(column.floorDepth, to));
		go(positionOf(to, stage.points));
	}

	// The steps that stand in for play: from one thing to the next.
	const marks = $derived([...column.things.map((t) => t[layout].y), floorY]);
	const deeper = $derived(marks.find((y) => y > at + 2));
	const shallower = $derived(marks.findLast((y) => y < at - 2));

	function press() {
		if (!run) return;
		if (run.playing) {
			run.stop();
			return;
		}
		if (at >= floorY) go(0);
		else go(at);
		run.start();
	}

	onMount(() => {
		const wide = window.matchMedia('(min-width: 760px)');
		const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
		let queued = 0;
		const refit = () => {
			cancelAnimationFrame(queued);
			queued = requestAnimationFrame(fit);
		};
		const sizes = new ResizeObserver(refit);
		for (const node of col.querySelectorAll('li[data-row]')) sizes.observe(node);
		const sized = () => {
			layout = wide.matches ? 'wide' : 'narrow';
			refit();
			measure();
		};
		const moved = () => {
			still = motion.matches;
			if (still) run?.stop();
		};
		let carried = 0;
		run = player(
			(seconds) => {
				// Whole pixels only: a browser drops the rest of a scroll.
				carried += seconds * 90;
				const whole = Math.floor(carried);
				carried -= whole;
				if (whole) window.scrollBy({ top: whole, behavior: 'instant' });
				// A very tall window reaches its foot before the column's foot passes the middle.
				const more =
					window.scrollY + window.innerHeight < document.documentElement.scrollHeight - 1;
				return more && col.getBoundingClientRect().bottom > middle();
			},
			(now) => (playing = now),
			{
				request: (tick) => requestAnimationFrame(tick),
				cancel: (handle) => cancelAnimationFrame(handle)
			}
		);
		// The reader's own hand stops the play.
		const stop = (event: Event) => {
			if (!(event.target as Element).closest?.('.ifig-play')) run?.stop();
		};
		const hands = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
		for (const name of hands) window.addEventListener(name, stop, { passive: true });
		window.addEventListener('scroll', measure, { passive: true });
		window.addEventListener('resize', sized);
		wide.addEventListener('change', sized);
		motion.addEventListener('change', moved);
		moved();
		sized();
		live = true;
		return () => {
			run?.stop();
			cancelAnimationFrame(queued);
			sizes.disconnect();
			for (const name of hands) window.removeEventListener(name, stop);
			window.removeEventListener('scroll', measure);
			window.removeEventListener('resize', sized);
			wide.removeEventListener('change', sized);
			motion.removeEventListener('change', moved);
		};
	});
</script>

{#snippet thing(one: Thing, at: number)}
	<li
		class={[
			'thing',
			{
				left: one.narrow.side < 0,
				'pale-narrow': one.narrow.pale,
				'pale-wide': one.wide.pale,
				'ground-narrow': one.narrow.ground,
				'ground-wide': one.wide.ground
			}
		]}
		data-row="thing {at}"
		style:--narrow-top="{one.narrow.top}px"
		style:--wide-top="{one.wide.top}px"
		data-depth={one.depth}
	>
		<span class="vh">{words.kinds[one.group]}: </span>
		<a href={one.href}>{one.name}</a>
		<span class="line">{one.line}</span>
		{#if one.placed}<i>{words.placed[one.placed]}</i>{/if}
		{#if one.drawing}<Drawn drawing={one.drawing} />{/if}
	</li>
{/snippet}

{#snippet band(one: Band, at: number)}
	<li
		class={['band', one.type, { 'pale-narrow': one.narrow.pale, 'pale-wide': one.wide.pale }]}
		data-row="band {at}"
		style:--narrow-top="{one.narrow.top}px"
		style:--wide-top="{one.wide.top}px"
		style:--narrow-band={one.narrow.ground}
		style:--wide-band={one.wide.ground}
	>
		{#if one.type === 'fact'}<span class="vh">{interactive.metres(one.depth)}: </span>{/if}
		{one.text}
		{#if one.note}<small>{one.note}</small>{/if}
		{#if one.tighter}<small>{words.tighter(one.depth)}</small>{/if}
		{#if one.drawing}<Drawn drawing={one.drawing} />{/if}
	</li>
{/snippet}

<div class={['ifig-column', { live }]} id="ifig-surface">
	<ul class="legend" aria-label={words.key}>
		{#each groups as group (group)}
			<li>
				<svg width="11" height="11" aria-hidden="true" class={group}>
					{#if group === 'place'}
						<rect x="2" y="2" width="7" height="7" transform="rotate(45 5.5 5.5)" />
					{:else}
						<circle cx="5.5" cy="5.5" r="3.8" />
					{/if}
				</svg>
				{words.legend[group]}
			</li>
		{/each}
	</ul>
	<p class="vh">{column.alt}</p>
	{#if live}
		<!-- The controls stand after sixty links; this is the short way to them. -->
		<button type="button" class="skip" onclick={skip}>
			{words.skip}
		</button>
	{/if}
	<p class="first">{column.firstZone}</p>

	<div class="plate">
		<div class="water">
			<div
				class="col"
				bind:this={col}
				style:--narrow-height="{column.narrow.height}px"
				style:--wide-height="{column.wide.height}px"
				style:--narrow-ground={column.narrow.ground}
				style:--wide-ground={column.wide.ground}
			>
				<Marks {column} layout="narrow" />
				<Marks {column} layout="wide" />
				{#each ['narrow', 'wide'] as const as size (size)}
					{#each column[size].grades as grade (grade.depth)}
						<span
							class={['grade', size, { pale: grade.pale }]}
							style:top="{grade.y}px"
							style:background={grade.ground}
							aria-hidden="true">{interactive.metres(grade.depth)}</span
						>
					{/each}
				{/each}
				<ol class="things" role="list" aria-label={words.things}>
					{#each rows as row, k (k)}
						{#if row.thing}
							{@render thing(row.thing, row.at)}
						{:else if row.band}
							{@render band(row.band, row.at)}
						{/if}
					{/each}
				</ol>
			</div>

			<div class="floor">
				<span class="gem" aria-hidden="true"></span>
				<h2><a href={column.floor.href}>{column.floor.name}</a></h2>
				<p class="deep">{interactive.metres(column.floorDepth)}</p>
				{#each column.floor.text as paragraph, k (k)}
					<p>{paragraph}</p>
				{/each}
				{#if column.floor.things.length}
					<p class="small">{words.onFloor}</p>
					<ul class="floor-things">
						{#each column.floor.things as thing (thing.name)}
							<li>
								<span class="vh">{words.kinds[thing.group]}: </span>
								<a href={thing.href}>{thing.name}</a>
								· {thing.line}
								{#if thing.drawing}<Drawn drawing={thing.drawing} />{/if}
							</li>
						{/each}
					</ul>
				{/if}
				{#if column.floor.note}<p class="small">{column.floor.note}</p>{/if}
				<a class="up" href="#ifig-surface">{words.back}</a>
			</div>

			<div class="bar" role="group" aria-label={words.controls}>
				<p class="readout" aria-hidden="true">
					<strong>{words.readout(depth)}</strong>
					<span>{words.pressure(bar)}</span>
				</p>
				<div class="buttons" bind:this={play}>
					{#if still}
						<button type="button" onclick={() => go(shallower ?? 0)} disabled={at <= 0}>
							{words.shallower}
						</button>
						<button type="button" onclick={() => go(deeper ?? floorY)} disabled={at >= floorY}>
							{words.deeper}
						</button>
					{:else}
						<button type="button" class="ifig-play" aria-pressed={playing} onclick={press}>
							{playing ? words.pause : words.play}
						</button>
					{/if}
				</div>
			</div>
		</div>

		<div class="rail">
			<div class="rail-hold">
				<input
					bind:this={rail}
					type="range"
					min="0"
					max={floorY}
					step="1"
					value={Math.round(at)}
					aria-label={words.rail}
					aria-orientation="vertical"
					aria-valuetext={words.valueText(depth, bar)}
					oninput={(event) => go(Number(event.currentTarget.value))}
					onkeydown={key}
				/>
				<div class="ticks" aria-hidden="true">
					{#each ticks as tick (tick.depth)}
						<span style:top="{(tick.y / floorY) * 100}%"><b>{tick.text}</b></span>
					{/each}
				</div>
			</div>
		</div>
	</div>
	{#if live && inWater}
		<div class="readline" style:left="{readline}px" aria-hidden="true"></div>
	{/if}
</div>

<style>
	.ifig-column {
		--serif: 'Source Serif 4', Georgia, serif;
		--clear: 64px;
		margin-top: 8px;
	}
	.skip {
		position: absolute;
		left: -200vw;
		min-height: 44px;
		padding-inline: 14px;
		border: 1px solid var(--rule);
		border-radius: 8px;
		background: transparent;
		color: var(--ink);
		font: 600 14px var(--text-font);
	}
	.skip:focus {
		position: static;
		display: block;
		margin: 0 auto 10px;
	}
	/* A focused name is not left under the read-out bar. */
	:global(html:has(.ifig-column.live)) {
		scroll-padding-bottom: 150px;
	}
	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: 6px 18px;
		list-style: none;
		margin: 0 0 18px;
		padding: 0;
		font-size: 0.8rem;
		color: var(--muted);
	}
	.legend li {
		display: flex;
		align-items: center;
		gap: 7px;
	}
	.legend svg {
		flex: none;
	}
	.legend .animal {
		fill: #7fb0d8;
	}
	.legend .craft {
		fill: none;
		stroke: var(--ink);
		stroke-width: 1.6;
	}
	.legend .place {
		fill: #d9b06a;
	}
	.first {
		font: italic 400 1.05rem/1.4 var(--serif);
		text-align: center;
		margin: 0 0 12px;
		color: #b9d5e6;
	}
	.plate {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 44px;
		gap: 4px;
		/* On a phone the water takes the page's gutter: width is what the labels need. */
		margin-left: calc(-1 * var(--gutter, 16px));
		margin-right: calc(-1 * var(--gutter, 16px) + 2px);
	}
	.water {
		position: relative;
		color: #23272b;
		min-width: 0;
	}
	.col {
		position: relative;
		height: var(--narrow-height);
		background: var(--narrow-ground);
		/* The labels stay inside the water. */
		overflow: hidden;
	}
	.col::before,
	.col::after {
		content: '';
		position: absolute;
		inset: 3px;
		border: 1px solid rgb(35 39 43 / 0.3);
		pointer-events: none;
	}
	.col::after {
		inset: 7px;
		border-color: rgb(35 39 43 / 0.55);
	}
	:global(.ifig-column .marks) {
		position: absolute;
		left: 0;
		top: 0;
		pointer-events: none;
	}
	:global(.ifig-column .marks.wide),
	.grade.wide {
		display: none;
	}
	ol {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.thing {
		position: absolute;
		top: var(--narrow-top);
		/* 22px from the axis: the gap the leader crosses. */
		left: calc(50% + 22px);
		width: min(125px, calc(50% - 32px));
		line-height: 1.3;
		overflow-wrap: break-word;
	}
	.thing.ground-narrow {
		background: #2b4a6b;
		box-shadow: 0 0 0 4px #2b4a6b;
		border-radius: 2px;
		text-shadow: none;
	}
	.thing.left {
		left: auto;
		right: calc(50% + 22px);
		text-align: right;
	}
	.thing.left :global(img) {
		margin-left: auto;
	}
	.thing a {
		display: block;
		font: 600 15px/1.2 var(--serif);
		color: inherit;
		text-decoration: none;
		overflow-wrap: break-word;
	}
	/* The whole label is the link's target. */
	.thing a::after {
		content: '';
		position: absolute;
		inset: -4px;
	}
	.thing a:hover {
		text-decoration: underline;
	}
	.thing a:focus-visible {
		outline: none;
	}
	.thing a:focus-visible::after {
		outline: 3px solid #1b6fd1;
		background: rgb(255 255 255 / 0.12);
		border-radius: 6px;
	}
	.line {
		display: block;
		font-size: 12px;
		line-height: 1.35;
		margin-top: 2px;
	}
	.thing i {
		display: block;
		font-size: 11px;
		line-height: 1.35;
		opacity: 0.85;
	}
	.thing.pale-narrow,
	.band.pale-narrow,
	.grade.pale {
		color: #fbf8f0;
	}
	.thing {
		text-shadow:
			0 0 3px rgb(233 240 238 / 0.9),
			0 0 6px rgb(200 218 228 / 0.8);
	}
	.thing.pale-narrow {
		text-shadow:
			0 0 3px #1f3852,
			0 0 6px #1f3852;
	}
	.thing.pale-narrow :global(img),
	.band.pale-narrow :global(img) {
		filter: drop-shadow(0 0 1.5px rgb(233 240 238 / 0.85));
	}
	.band {
		position: absolute;
		top: var(--narrow-top);
		left: 14px;
		right: 14px;
		padding: 8px 6px;
		text-align: center;
		font: italic 400 15px/1.45 var(--serif);
		background: var(--narrow-band);
		color: #2c4a66;
	}
	.band.zone {
		border-block: 1px solid currentcolor;
		letter-spacing: 0.02em;
	}
	.band.scale {
		font: 600 12px/1.45 var(--text-font);
		letter-spacing: 0.04em;
	}
	.band small {
		display: block;
		font: 400 12px/1.4 var(--text-font);
		margin-top: 3px;
	}
	.band :global(img) {
		margin-inline: auto;
	}
	.grade {
		position: absolute;
		left: 50%;
		transform: translate(-50%, -50%);
		padding: 1px 5px;
		font-size: 10px;
		letter-spacing: 0.04em;
		white-space: nowrap;
		color: #2c4a66;
	}
	.floor {
		position: relative;
		border-top: 2px solid #3d4448;
		padding: 44px 20px 36px;
		text-align: center;
		background:
			radial-gradient(circle at 1.5px 1.5px, rgb(122 92 60 / 0.28) 0.6px, transparent 1px) 0 0 / 7px
				7px,
			linear-gradient(#e9dcbd, #d9c79d);
		color: #2f2a20;
	}
	.floor::before {
		content: '';
		position: absolute;
		inset-inline: 0;
		top: 5px;
		height: 14px;
		border-top: 1px solid rgb(107 79 51 / 0.45);
		border-bottom: 1px solid rgb(107 79 51 / 0.25);
	}
	.gem {
		position: absolute;
		left: 50%;
		top: 1px;
		width: 11px;
		height: 11px;
		margin-left: -5.5px;
		background: #a5341f;
		transform: rotate(45deg);
		outline: 2px solid #f5f0e4;
	}
	.floor h2 {
		font: 700 28px/1.15 var(--serif);
		color: #8e2b19;
		margin: 0;
	}
	.floor h2 a {
		display: inline-block;
		min-height: 44px;
		padding-block: 6px;
		color: inherit;
		text-decoration: none;
	}
	.floor h2 a:hover {
		text-decoration: underline;
	}
	.floor .deep {
		font: 600 20px var(--serif);
		margin: 2px auto 10px;
	}
	.floor p {
		margin-inline: auto;
		max-width: 46ch;
		font: 400 15px/1.5 var(--serif);
	}
	.floor .small {
		font: 400 12px/1.45 var(--text-font);
		margin-block: 14px 8px;
	}
	.floor-things {
		list-style: none;
		margin: 0;
		padding: 0;
		font-size: 13px;
	}
	/* Room between them, so that a drawing is not taken for the next name's. */
	.floor-things li + li {
		margin-top: 28px;
		padding-top: 8px;
		border-top: 1px solid rgb(107 79 51 / 0.3);
	}
	.floor-things a {
		display: inline-block;
		padding-block: 10px;
		font: 600 15px var(--serif);
		color: inherit;
	}
	.floor-things :global(img) {
		margin-inline: auto;
	}
	.floor :global(em) {
		text-align: center;
	}
	.up {
		display: inline-flex;
		align-items: center;
		min-height: 48px;
		padding-inline: 22px;
		margin-top: 14px;
		border: 1px solid #23272b;
		outline: 1px solid #23272b;
		outline-offset: 3px;
		background: #f5f0e4;
		color: #23272b;
		font-weight: 600;
		text-decoration: none;
	}
	.up:focus-visible,
	.floor h2 a:focus-visible,
	.floor-things a:focus-visible {
		outline: 3px solid #1b6fd1;
	}
	.bar {
		position: sticky;
		bottom: var(--clear);
		z-index: 3;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
		min-height: 56px;
		padding: 5px 10px;
		background: #f5f0e4;
		color: #23272b;
		border-top: 1px solid #23272b;
		visibility: hidden;
	}
	.live .bar,
	.live .rail-hold {
		visibility: visible;
	}
	.readout {
		margin: 0;
		font-variant-numeric: tabular-nums;
		line-height: 1.2;
	}
	.readout strong {
		display: block;
		font: 600 20px/1.15 var(--serif);
	}
	.readout span {
		display: block;
		font-size: 12px;
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
		justify-content: flex-end;
		gap: 6px;
	}
	.buttons button {
		min-height: 44px;
		min-width: 88px;
		padding-inline: 12px;
		border: 1px solid #23272b;
		border-radius: 8px;
		background: transparent;
		color: inherit;
		font: 600 14px var(--text-font);
		cursor: pointer;
	}
	.buttons button:hover {
		border-color: #8e2b19;
	}
	.buttons button[aria-pressed='true'] {
		background: #23272b;
		color: #f5f0e4;
	}
	.buttons button:disabled {
		opacity: 0.45;
		cursor: default;
	}
	.buttons button:focus-visible {
		outline: 3px solid #1b6fd1;
		outline-offset: 2px;
	}
	.rail {
		position: relative;
	}
	.rail-hold {
		position: sticky;
		top: 8px;
		height: calc(100vh - 16px - var(--clear));
		height: calc(100dvh - 16px - var(--clear));
		background: #f5f0e4;
		border-radius: 8px;
		padding-block: 10px;
		visibility: hidden;
	}
	.rail input {
		position: absolute;
		inset: 10px 0;
		width: 44px;
		height: calc(100% - 20px);
		margin: 0;
		writing-mode: vertical-lr;
		direction: ltr;
		appearance: none;
		background: none;
		cursor: pointer;
		z-index: 1;
	}
	.rail input:focus-visible {
		outline: 3px solid #1b6fd1;
	}
	.rail input::-webkit-slider-thumb {
		appearance: none;
		width: 20px;
		height: 14px;
		border: 3px solid #2c4a66;
		border-radius: 8px;
		background: #f5f0e4;
	}
	.rail input:active::-webkit-slider-thumb {
		width: 26px;
		height: 18px;
	}
	.rail input::-moz-range-thumb {
		width: 14px;
		height: 8px;
		border: 3px solid #2c4a66;
		border-radius: 8px;
		background: #f5f0e4;
	}
	.ticks {
		position: absolute;
		inset: 17px 0;
		color: #23272b;
		pointer-events: none;
	}
	/* The rail's line lies under the words; the input, and its thumb, above both. */
	.ticks::before {
		content: '';
		position: absolute;
		top: -7px;
		bottom: -7px;
		left: 50%;
		border-left: 1px solid #23272b;
	}
	.ticks span {
		position: absolute;
		inset-inline: 0;
		transform: translateY(2px);
		border-top: 1px solid #23272b;
		margin-inline: 8px;
		font-size: 10px;
		line-height: 13px;
		text-align: center;
		white-space: nowrap;
	}
	/* The words stand on their own patch, so the rail's line does not cross them out. */
	.ticks b {
		position: relative;
		top: 2px;
		padding-inline: 2px;
		background: #f5f0e4;
		font-weight: 600;
	}
	.readline {
		position: fixed;
		top: 50%;
		width: 14px;
		border-top: 1px dashed rgb(35 39 43 / 0.55);
		pointer-events: none;
		z-index: 4;
	}
	@media (min-width: 760px) {
		.plate {
			grid-template-columns: minmax(0, 1fr) 52px;
			gap: 8px;
			margin-inline: 0;
		}
		.col {
			height: var(--wide-height);
			background: var(--wide-ground);
		}
		:global(.ifig-column .marks.narrow),
		.grade.narrow {
			display: none;
		}
		:global(.ifig-column .marks.wide) {
			display: block;
		}
		.grade.wide {
			display: inline;
		}
		.thing {
			top: var(--wide-top);
			left: calc(50% + 34px);
			width: min(250px, calc(50% - 44px));
		}
		.thing.left {
			left: auto;
			right: calc(50% + 34px);
		}
		.thing a {
			font-size: 17px;
		}
		.line {
			font-size: 13px;
		}
		.band {
			top: var(--wide-top);
			left: 60px;
			right: 60px;
			font-size: 17px;
			background: var(--wide-band);
		}
		.thing.pale-narrow,
		.band.pale-narrow {
			color: #23272b;
			text-shadow:
				0 0 3px rgb(233 240 238 / 0.9),
				0 0 6px rgb(200 218 228 / 0.8);
		}
		.band.pale-narrow {
			color: #2c4a66;
			text-shadow: none;
		}
		.thing.pale-narrow :global(img),
		.band.pale-narrow :global(img) {
			filter: none;
		}
		.thing.ground-narrow {
			background: none;
			box-shadow: none;
		}
		.thing.ground-wide {
			background: #2b4a6b;
			box-shadow: 0 0 0 4px #2b4a6b;
		}
		.thing.pale-wide,
		.band.pale-wide {
			color: #fbf8f0;
		}
		.thing.pale-wide {
			text-shadow:
				0 0 3px #1f3852,
				0 0 6px #1f3852;
		}
		.thing.pale-wide :global(img),
		.band.pale-wide :global(img) {
			filter: drop-shadow(0 0 1.5px rgb(233 240 238 / 0.85));
		}
	}
	@media (min-width: 900px) {
		.ifig-column {
			--clear: 0px;
		}
	}
</style>
