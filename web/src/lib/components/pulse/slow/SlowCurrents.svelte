<!-- Four slow changes on one axis of years, read together at one moment, over the stretch a
reader chooses, each openable to its finest data; then the heat of each year as a stripe. A filled
area stands on zero: the first year's heat, and the first year's level. -->
<script lang="ts">
	import { slow as words } from '#lib/strings/pulse-slow.ts';
	import LineChart from '../chart/LineChart.svelte';
	import {
		dateSaid,
		figuresOf,
		fit,
		nearest,
		RANGES,
		ticks,
		windowOf,
		within,
		yearMeans,
		type Point,
		type RangeName
	} from '../chart/series.ts';
	import { colourOf } from './paint.ts';
	import {
		acidOf,
		energyYears,
		heatOf,
		OXYGEN,
		riseOf,
		SEA_MARKS,
		type AcidData,
		type HeatData,
		type HeatDetail,
		type SeaData,
		type SeaDetail
	} from './records.ts';

	type Key = 'heat' | 'sea' | 'acid' | 'oxygen';

	let {
		heat,
		sea,
		acid,
		articles = {},
		details = {},
		onopen = () => {},
		range = $bindable('all'),
		open = $bindable(null)
	}: {
		range?: RangeName;
		open?: 'heat' | 'sea' | 'acid' | 'oxygen' | null;
		heat: HeatData | null;
		sea: SeaData | null;
		acid: AcidData | null;
		// The science article of each, where the site has one.
		articles?: Partial<Record<Key, string>>;
		// The finer records, once a chart has been opened; false where one could not be read.
		details?: { heat?: HeatDetail | false; sea?: SeaDetail | false };
		onopen?: (key: 'heat' | 'sea') => void;
	} = $props();

	const c = words.currents;
	// The moment being read in all four, or null for the newest values.
	let at = $state<number | null>(null);

	const signed = (v: number, digits: number) =>
		`${v < 0 && v.toFixed(digits) !== (0).toFixed(digits) ? '−' : '+'}${Math.abs(v).toFixed(digits)}`;

	// Each record in its own unit: heat in 10^21 J above the first year, the level in cm above the
	// first year, pH, and oxygen in per cent.
	const records = $derived.by(() => {
		const out: {
			key: Key;
			points: Point[];
			fine: Point[] | null;
			kind: 'year' | 'quarter' | 'day' | 'month';
			reach: number;
		}[] = [];
		if (heat) {
			const zero = heat['upper-700'][0][1];
			const rows = (list: [number, number][], middle: number): Point[] =>
				list.map(([t, v]) => [t + middle, (v - zero) * 10]);
			const opened = open === 'heat' && details.heat;
			out.push({
				key: 'heat',
				points: rows(heat['upper-700'], 0.5),
				fine: opened ? rows(opened.quarters, 0) : null,
				kind: opened ? 'quarter' : 'year',
				reach: opened ? 0.2 : 0.6
			});
		}
		if (sea) {
			const zero = sea.years[0][1];
			const rows = (list: [number, number][], middle: number): Point[] =>
				list.map(([t, v]) => [t + middle, (v - zero) / 10]);
			const opened = open === 'sea' && details.sea;
			out.push({
				key: 'sea',
				points: rows(sea.years, 0.5),
				fine: opened ? rows(opened.points, 0) : null,
				kind: opened ? 'day' : 'year',
				reach: opened ? 0.1 : 0.6
			});
		}
		if (acid) {
			out.push({ key: 'acid', points: acid.voyages, fine: null, kind: 'month', reach: 0.5 });
		}
		out.push({ key: 'oxygen', points: OXYGEN, fine: null, kind: 'year', reach: 0.6 });
		return out;
	});

	const newest = $derived(
		Math.max(2025, ...records.flatMap((r) => (r.fine ?? r.points).slice(-1).map((p) => p[0])))
	);
	const span = $derived(windowOf(range, 1955, Math.ceil(newest)));
	const years = $derived.by(() => {
		const every = span[1] - span[0] > 40 ? 10 : span[1] - span[0] > 15 ? 5 : 2;
		const out = [];
		for (let t = Math.ceil(span[0] / every) * every; t < span[1]; t += every) out.push(t);
		return out;
	});

	const unit = (key: Key, v: number) =>
		key === 'heat'
			? c.joules(signed(v, 0))
			: key === 'sea'
				? c.rise(signed(v, 1))
				: key === 'acid'
					? `pH ${v.toFixed(2)}`
					: `${signed(v, 0)}%`;
	const change = (key: Key, v: number) =>
		key === 'heat'
			? c.energy(energyYears(v), v >= 0)
			: key === 'sea'
				? c.rise(signed(v, 1))
				: key === 'acid'
					? `pH ${signed(v, 2)}`
					: `${signed(v, 0)}%`;

	function rowOf(record: (typeof records)[number]) {
		const { key, kind, reach } = record;
		const held = record.fine ?? record.points;
		const shown = key === 'oxygen' ? held : within(held, span);
		const big = open === key;
		const values = shown.map((p) => p[1]);
		let low = Math.min(...values);
		let high = Math.max(...values);
		const zero = key === 'heat' || key === 'sea' ? 0 : null;
		if (zero !== null) [low, high] = [Math.min(low, 0), Math.max(high, 0)];
		if (key === 'oxygen') [low, high] = [-3, 0.5];
		if (!values.length) [low, high] = [0, 1];
		const marked = ticks(low, high, big ? 5 : 2)
			.filter(() => key !== 'oxygen')
			.map((t) => ({
				value: t.value,
				text:
					key === 'sea'
						? c.rise(t.value.toFixed(t.digits))
						: key === 'heat'
							? t.value.toLocaleString('en-US')
							: t.value.toFixed(Math.max(2, t.digits))
			}));

		// The moment read, and what the series holds there.
		let read: Point | null = null;
		let value = '';
		let under = '';
		if (at !== null) {
			if (key === 'oxygen') {
				read = nearest(OXYGEN, at, reach);
				value = read ? (read[0] === 1960 ? c.oxygenStart : c.oxygenEnd) : c.between;
				under = dateSaid(at, 'year');
			} else {
				read = nearest(shown, at, reach);
				const from = shown[0];
				value = read ? unit(key, read[1]) : at < (held[0]?.[0] ?? 0) ? c.none : c.later;
				under = read ? dateSaid(read[0], kind) : dateSaid(at, 'year');
				if (read && from) {
					const gained = read[1] - from[1];
					const since = dateSaid(from[0], kind);
					// Heat is said by what a person can grasp, the joules second.
					if (key === 'heat') {
						value = c.since(c.energy(energyYears(gained), gained >= 0), since);
						under += `. ${unit(key, gained)}`;
					} else under += `. ${c.since(change(key, gained), since)}`;
				}
			}
		}
		return {
			...record,
			shown,
			big,
			domain: [low, high] as [number, number],
			zero,
			marked,
			read,
			value,
			under
		};
	}
	const rows = $derived(records.map(rowOf));

	// What each row says while no moment is read.
	const resting = $derived.by(() => {
		const out: Record<Key, [string, string]> = {
			heat: ['', ''],
			sea: ['', ''],
			acid: ['', ''],
			oxygen: [c.oxygenLess, c.noLine]
		};
		if (heat) {
			const h = heatOf(heat['upper-700']);
			out.heat =
				h.most === h.last
					? [c.most(h.last), c.ofAll(h.count, energyYears(h.more), h.first, h.more.toString())]
					: [c.mostWas(h.most), c.energy(energyYears(h.more), h.more >= 0)];
		}
		if (sea) {
			const r = riseOf(sea);
			const day = new Date(`${sea.to}T00:00:00Z`);
			// The newest year may not be over: how far it reaches is said.
			const reaches =
				day.getUTCFullYear() === r.last
					? `; ${c.reaches(r.last, dateSaid(r.last + (day.getTime() - Date.UTC(r.last, 0, 1)) / 31_557_600_000, 'day').replace(` ${r.last}`, ''))}`
					: '';
			out.sea = [c.rise(signed(r.cm, 1)), c.span(r.first, r.last) + reaches];
		}
		if (acid) {
			const a = acidOf(acid);
			out.acid = [c.ph(a.first, a.last), `${c.voyages(a.voyages)}, ${a.since} to ${a.until}`];
		}
		return out;
	});
	// With fewer years chosen, each says what changed in them, and which they are.
	function rest(row: (typeof rows)[number]): [string, string] {
		const { key } = row;
		if (range === 'all' || key === 'oxygen' || row.shown.length < 2) return resting[key];
		const points = key === 'acid' ? row.shown : within(row.points, span);
		if (points.length < 2) return resting[key];
		const [from, to] = [points[0], points.at(-1)!];
		const years = c.window(Math.floor(from[0]), Math.floor(to[0]));
		if (key === 'acid') {
			const line = fit(points);
			return [c.ph(line.at(from[0]).toFixed(2), line.at(to[0]).toFixed(2)), years];
		}
		return [change(key, to[1] - from[1]), years];
	}

	const about = (key: Key): string =>
		key === 'heat'
			? c.heatIn(heat!['upper-700'][0][0])
			: key === 'sea'
				? c.seaSince(sea!.years[0][0])
				: key === 'acid'
					? c.acidSince(acidOf(acid!).since, acidOf(acid!).until)
					: c.oxygenSince;

	const guideOf = (shown: Point[]): [Point, Point] | null => {
		if (shown.length < 2) return null;
		const line = fit(shown);
		const [a, b] = [shown[0][0], shown.at(-1)![0]];
		return [
			[a, line.at(a)],
			[b, line.at(b)]
		];
	};

	// The few figures of an opened chart, for the years chosen.
	function figures(row: (typeof rows)[number]): [string, string][] {
		// The fastest ten years are chosen among whole years' averages.
		const annual = row.key === 'acid' ? yearMeans(row.shown) : within(row.points, span);
		const found = figuresOf(row.shown, annual);
		if (!found || row.key === 'oxygen') return [];
		const { key, kind } = row;
		const f = c.figures;
		const value = (v: number) => unit(key, v);
		const dated = (p: Point) => f.dated(value(p[1]), dateSaid(p[0], kind));
		// The voyages swing with the seasons: their change is that of the fitted line.
		const total =
			key === 'acid'
				? (found.decade / 10) * (found.last[0] - found.first[0])
				: found.last[1] - found.first[1];
		const more = (v: number) =>
			key === 'heat'
				? `${c.energy(energyYears(v), v >= 0)} (${c.joules(signed(v, 0))})`
				: change(key, v);
		const out: [string, string][] = [
			[f.start, dated(found.first)],
			[f.now, dated(found.last)],
			[f.change, more(total)],
			[f.pace, key === 'acid' ? `pH ${signed(found.decade, 3)}` : unit(key, found.decade)]
		];
		if (found.fastest) {
			const t = found.fastest;
			out.push([
				f.fastest,
				f.span(dateSaid(t.from, 'year'), dateSaid(t.to, 'year'), more(t.change))
			]);
		}
		out.push([f.high, dated(found.high)], [f.low, dated(found.low)]);
		return out;
	}

	// A chart that is already open when the page comes back asks for its finer record too.
	$effect(() => {
		if ((open === 'heat' || open === 'sea') && !details[open]) onopen(open);
	});

	function escape(event: KeyboardEvent, key: Key) {
		if (event.key !== 'Escape' || open !== key) return;
		const row = event.currentTarget as HTMLElement;
		open = null;
		at = null;
		row.querySelector<HTMLButtonElement>('.open')?.focus();
	}

	function toggle(key: Key) {
		open = open === key ? null : key;
		at = null;
	}
	function choose(name: RangeName) {
		range = name;
		at = null;
	}

	// The years of each table, one value a year.
	const tables = $derived.by(() => {
		const yearly = (points: Point[]) => {
			const by: Record<number, number[]> = {};
			for (const [t, v] of points) (by[Math.floor(t)] ??= []).push(v);
			return Object.entries(by).map(([year, list]) => [
				year,
				list.reduce((a, b) => a + b, 0) / list.length
			]) as [string, number][];
		};
		return records
			.filter((r) => r.key !== 'oxygen')
			.map((r) => ({
				key: r.key,
				name: c[r.key as 'heat' | 'sea' | 'acid'],
				unit:
					r.key === 'heat'
						? c.heatValue(heat!['upper-700'][0][0])
						: r.key === 'sea'
							? c.seaValue(sea!.years[0][0])
							: c.acidValue,
				digits: r.key === 'heat' ? 0 : r.key === 'sea' ? 1 : 3,
				rows: yearly(within(r.points, span))
			}));
	});

	const STRIPES = {
		stops: [0, 0.25, 0.5, 0.75, 1],
		colours: [
			[22, 64, 120],
			[70, 150, 200],
			[190, 226, 236],
			[255, 206, 140],
			[240, 138, 74]
		] as [number, number, number][]
	};
	const stripes = $derived.by(() => {
		if (!heat) return [];
		const values = heat['upper-700'].map((r) => r[1]);
		const [low, high] = [Math.min(...values), Math.max(...values)];
		return heat['upper-700'].map(([year, v]) => ({
			year,
			colour: `rgb(${colourOf(STRIPES, (v - low) / (high - low || 1))
				.map(Math.round)
				.join(' ')})`
		}));
	});

	const COLOURS: Record<Key, string> = {
		heat: '#ffc98a',
		sea: '#a9e4ff',
		acid: '#eafff4',
		oxygen: '#c7bdf5'
	};
</script>

<section class="currents" aria-labelledby="ps-currents">
	<div class="head">
		<h2 id="ps-currents">{c.title}</h2>
		<p>{c.lead}</p>
		<p class="hint">{c.hint}</p>
		<div class="times" role="group" aria-label={c.times}>
			{#each RANGES as name (name)}
				<button type="button" aria-pressed={range === name} onclick={() => choose(name)}
					>{c.ranges[name]}</button
				>
			{/each}
		</div>
	</div>

	{#each rows as row (row.key)}
		<!-- Escape closes what is open here. -->
		<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
		<article class={['row', { folded: open && !row.big }]} onkeydown={(e) => escape(e, row.key)}>
			<header>
				<div>
					<h3>{c[row.key]}</h3>
					<p>{about(row.key)}</p>
				</div>
				<div class="value">
					<p class="big">{at === null ? rest(row)[0] : row.value}</p>
					<p>{at === null ? rest(row)[1] : row.under}</p>
				</div>
				<button
					type="button"
					class="open"
					aria-expanded={row.big}
					aria-label={(row.big ? c.closeName : c.openName)(c[row.key])}
					onclick={() => toggle(row.key)}>{row.big ? c.close : c.open}</button
				>
			</header>
			{#if !open || row.big}
				{#if row.key === 'oxygen' && !within(OXYGEN, span).length}
					<p class="empty">{c.noneHere}</p>
				{:else}
					<LineChart
						points={row.shown}
						{span}
						domain={row.domain}
						height={row.big ? 320 : 104}
						label={c.label(c[row.key])}
						valuetext={at === null ? rest(row).join('. ') : `${row.value}. ${row.under}`}
						{at}
						read={row.read}
						zero={row.zero}
						look={row.key === 'acid' ? 'dots' : row.key === 'oxygen' ? 'ends' : 'line'}
						colour={COLOURS[row.key]}
						guide={row.key === 'acid' ? guideOf(row.shown) : null}
						ticks={row.marked}
						{years}
						marks={row.big && row.key === 'sea' ? SEA_MARKS : []}
						onread={(t) => (at = t)}
					/>
				{/if}
				<p class="years" aria-hidden="true">
					{#each years as year (year)}
						<span style:inset-inline-start="{((year - span[0]) / (span[1] - span[0])) * 100}%"
							>{year}</span
						>
					{/each}
				</p>
				{#if row.key === 'oxygen'}<p class="ends">{c.ends}</p>{/if}
			{/if}
			{#if row.big}
				<div class="closer">
					{#if (row.key === 'heat' || row.key === 'sea') && !row.fine}
						<p role="status">{details[row.key] === false ? c.detail.failed : c.detail.loading}</p>
					{:else}
						<p>{c.detail[row.key]}</p>
					{/if}
					{#if figures(row).length}
						<h4>
							{c.figures.title(
								c[row.key],
								Math.floor(row.shown[0][0]),
								Math.floor(row.shown.at(-1)![0])
							)}
						</h4>
						<dl>
							{#each figures(row) as [name, value] (name)}
								<div>
									<dt>{name}</dt>
									<dd>{value}</dd>
								</div>
							{/each}
						</dl>
						<p class="note">{row.key === 'acid' ? c.figures.fitted : c.figures.single}</p>
					{/if}
					{#if row.key === 'sea'}
						<h4>{c.marks.title}</h4>
						<ol>
							{#each SEA_MARKS as mark (mark.name)}
								<li>
									{c.marks[mark.name as '2023' | '2025']}
									<a href={mark.url} rel="external">{c.marks.source}</a>
								</li>
							{/each}
						</ol>
					{/if}
					<p>{c.more[row.key]}</p>
					{#if articles[row.key]}
						<p><a href={articles[row.key]}>{c.article[row.key]}</a></p>
					{/if}
				</div>
			{/if}
		</article>
	{/each}

	<p class="vh" aria-live="polite">
		{at === null ? '' : rows.map((r) => `${c[r.key]}: ${r.value}, ${r.under}`).join('. ')}
	</p>
	<div class="vh">
		{#each tables as table (table.key)}
			<table>
				<caption>{table.name}</caption>
				<thead>
					<tr><th scope="col">{c.year}</th><th scope="col">{table.unit}</th></tr>
				</thead>
				<tbody>
					{#each table.rows as [year, value] (year)}
						<tr><th scope="row">{year}</th><td>{value.toFixed(table.digits)}</td></tr>
					{/each}
				</tbody>
			</table>
		{/each}
	</div>

	{#if stripes.length}
		<div class="stripes" aria-hidden="true">
			{#each stripes as s (s.year)}<i style:background={s.colour}></i>{/each}
		</div>
		<p class="under">
			<span>{stripes[0].year}</span><span>{c.stripes}</span><span>{stripes.at(-1)!.year}</span>
		</p>
	{/if}
</section>

<style>
	.currents {
		padding-block: 48px 0;
		color: #fff;
	}
	.head,
	.row {
		padding-inline: var(--pf-edge);
	}
	h2 {
		margin: 0 0 8px;
		font-size: 2rem;
		font-weight: 300;
	}
	p {
		margin: 0;
	}
	.head p {
		max-inline-size: 74ch;
		color: #cfe3ee;
	}
	.head .hint {
		margin-block-start: 8px;
		font-size: 0.86rem;
	}
	.times {
		display: flex;
		flex-wrap: wrap;
		gap: 0 24px;
		margin-block: 8px 12px;
	}
	button {
		min-block-size: 44px;
		min-inline-size: 44px;
		padding: 0;
		border: 0;
		border-block-end: 2px solid transparent;
		border-radius: 0;
		background: none;
		color: #c4dbe8;
		font: inherit;
		cursor: pointer;
	}
	button:hover {
		color: var(--accent);
	}
	button[aria-pressed='true'] {
		color: #fff;
		border-block-end-color: var(--accent);
	}
	button:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}
	.row {
		padding-block: 6px;
	}
	.row.folded {
		border-block-start: 1px solid rgb(200 235 250 / 0.14);
	}
	header {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr) auto;
		gap: 4px 24px;
		align-items: start;
		margin-block-end: 6px;
	}
	h3 {
		margin: 0;
		font-size: 1.2rem;
		font-weight: 300;
	}
	header p {
		color: #dcecf5;
		font-size: 0.75rem;
	}
	.value {
		text-align: end;
	}
	.value .big {
		color: #fff;
		font-size: 1.25rem;
		font-weight: 300;
	}
	.open {
		font-size: 0.86rem;
		text-decoration: underline;
		text-underline-offset: 4px;
	}
	.years {
		position: relative;
		block-size: 1.5em;
		color: #dcecf5;
		font-size: 0.72rem;
	}
	.years span {
		position: absolute;
		translate: -50% 0;
	}
	.ends,
	.empty {
		color: #dcecf5;
		font-size: 0.75rem;
		text-align: center;
	}
	.closer {
		display: grid;
		gap: 12px;
		max-inline-size: 74ch;
		padding-block: 12px 16px;
		color: #cfe3ee;
		font-size: 0.9rem;
	}
	h4 {
		margin: 8px 0 0;
		color: #fff;
		font-size: 1rem;
		font-weight: 500;
	}
	dl {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 22ch), 1fr));
		gap: 10px 24px;
		margin: 0;
	}
	dt {
		font-size: 0.78rem;
	}
	dd {
		margin: 0;
		color: #fff;
	}
	ol {
		margin: 0;
		padding-inline-start: 1.4em;
	}
	.closer a {
		display: inline-block;
		min-block-size: 44px;
		min-inline-size: 44px;
		line-height: 44px;
		color: #fff;
		text-decoration: underline;
		text-underline-offset: 4px;
	}
	.note {
		font-size: 0.78rem;
	}
	.stripes {
		display: flex;
		block-size: 22px;
		margin-block-start: 18px;
	}
	.stripes i {
		flex: 1;
	}
	.under {
		display: flex;
		justify-content: space-between;
		gap: 12px;
		margin: 8px 0 0;
		padding-inline: var(--pf-edge);
		color: #cfe3ee;
		font-size: 0.84rem;
		text-align: center;
	}
	@media (max-width: 699px) {
		header {
			grid-template-columns: minmax(0, 1fr) auto;
		}
		.value {
			grid-column: 1 / -1;
			grid-row: 2;
			text-align: start;
		}
		.open {
			grid-column: 2;
			grid-row: 1;
		}
	}
</style>
