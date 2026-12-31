<!-- The display on the map: one of five views of the day, over the line of each year's share. -->
<script lang="ts">
	import { front as words } from '#lib/strings/pulse-front.ts';
	import Reader from '../chart/Reader.svelte';
	import { nearestIndex } from '../chart/read.ts';
	import {
		dayOfAnyYear,
		leading,
		longDay,
		month,
		opening,
		shortDay,
		signed,
		type PulseData
	} from './front.ts';

	let { data }: { data: PulseData } = $props();

	const VIEWS = ['strength', 'seasons', 'latitude', 'oceans', 'nino'] as const;
	type View = (typeof VIEWS)[number];
	const COLOURS = ['#deaa58', '#e77034', '#d9383c', '#a02463'];
	const CLASSES = ['1', '2', '3', '4'] as const;

	let picked = $state<View | null>(null);
	const view = $derived(picked ?? opening(data));

	function key(event: KeyboardEvent, k: number) {
		const n = VIEWS.length;
		const to = { ArrowRight: (k + 1) % n, ArrowLeft: (k + n - 1) % n, Home: 0, End: n - 1 }[
			event.key
		];
		if (to === undefined) return;
		event.preventDefault();
		picked = VIEWS[to];
		(event.currentTarget as HTMLElement).parentElement!.querySelectorAll('button')[to].focus();
	}

	const percent = (v: number) => `${Math.round(v)}%`;
	const path = (points: [number, number][]) =>
		points.map(([x, y], k) => `${k ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');

	// The dial: an arc for each strength, on the whole ring of the ocean.
	const arc = (r: number, from: number, to: number) => {
		const p = (q: number) => `${(r * Math.sin(q)).toFixed(2)} ${(-r * Math.cos(q)).toFixed(2)}`;
		return `M${p(from)}A${r} ${r} 0 ${to - from > Math.PI ? 1 : 0} 1 ${p(to)}`;
	};
	const segments = $derived.by(() => {
		let from = 0;
		return CLASSES.map((c, k) => {
			const to = from + (data.share[c] / 100) * 2 * Math.PI;
			const d = to - from > 0.03 ? arc(74, from + 0.012, to - 0.012) : '';
			from = to;
			return { d, colour: COLOURS[k], name: words.strength[k], share: data.share[c] };
		});
	});
	const share = $derived(`${data.share.all.toFixed(1)}%`);

	// The seasons: a ring a year, the newest in amber; the one before it too while the newest is
	// short.
	const radius = (v: number) => 34 + v * 2.05;
	const rings = $derived(
		Object.entries(data.seasons).map(([year, points]) => ({
			year,
			reached: points.at(-1)![0],
			points: points.map(([day, v]): [number, number] => {
				const q = (day / 365.25) * 2 * Math.PI;
				return [radius(v) * Math.sin(q), -radius(v) * Math.cos(q)];
			})
		}))
	);
	const newest = $derived(rings.at(-1));
	const lead = $derived(newest && leading(rings, (ring) => ring.reached));
	const older = $derived(rings.slice(0, lead === newest ? -1 : -2));

	// The latitudes, from the south at the foot.
	const zy = (lat: number) => 110 - (lat / 60) * 104;
	const zonal = $derived(data.zonal.map(([lat, v]): [number, number] => [62 + v * 92, zy(lat)]));
	const warmest = $derived(data.zonal.reduce((a, b) => (b[1] > a[1] ? b : a)));

	// The oceans as petals.
	const petalR = (v: number) => 16 + v * 0.92;
	const petal = (q: number, r: number, w: number) => {
		const f = (a: number, l: number) =>
			`${(l * Math.sin(a)).toFixed(1)} ${(-l * Math.cos(a)).toFixed(1)}`;
		const [A, B] = [q - w, q + w];
		return `M${f(q, 16)}C${f(A, 16 + (r - 16) * 0.5)} ${f(A * 0.55 + q * 0.45, r * 0.98)} ${f(q, r)}C${f(B * 0.55 + q * 0.45, r * 0.98)} ${f(B, 16 + (r - 16) * 0.5)} ${f(q, 16)}Z`;
	};

	// Off Peru, two years side by side on one axis of 730 days.
	const nx = (day: string, first: number) =>
		40 + ((Date.parse(day) - Date.UTC(first, 0, 1)) / 86_400_000 / 730) * 278;
	const ny = (v: number) => 208 - ((v + 1.2) / 8.6) * 196;
	const peru = $derived(
		data.peru.map((pair) => ({
			first: pair.first,
			points: pair.points.map(([day, v]): [number, number] => [nx(day, pair.first), ny(v)])
		}))
	);
	const before = $derived(peru[0]);
	const current = $derived(peru.at(-1)!);
	// An El Niño keeps the year in which it began; both years are named once it runs into a second.
	const currentName = $derived.by(() => {
		const { first, points } = data.peru.at(-1)!;
		return Number(points.at(-1)![0].slice(0, 4)) > first ? `${first}–${first + 1}` : `${first}`;
	});

	const quarters = [0, 3, 6, 9].map((m) => {
		const q = ((m + 0.5) / 12) * 2 * Math.PI;
		return { name: month(m), x: 152 * Math.sin(q), y: -150 * Math.cos(q) + 4 };
	});
	const petals = $derived(
		data.oceans.map((one, i) => {
			const q = ((i + 0.5) / data.oceans.length) * 2 * Math.PI;
			const l = Math.max(petalR(one.all) + 12, 74);
			return {
				key: one.key,
				outer: petal(q, petalR(one.all), 0.56),
				inner: petal(q, petalR(one.strong), 0.5),
				anchor: Math.sin(q) > 0.2 ? 'start' : Math.sin(q) < -0.2 ? 'end' : 'middle',
				x: l * 1.06 * Math.sin(q),
				y: -l * 0.98 * Math.cos(q),
				name: words.oceans[one.key],
				share: percent(one.all)
			};
		})
	);

	// Each year's share.
	const yx = (k: number) => 2 + (k / Math.max(1, data.yearly.length - 1)) * 316;
	const yy = (v: number) => 84 - v * 1.75;
	const yearly = $derived(data.yearly.map(([, v], k): [number, number] => [yx(k), yy(v)]));
	const firstYear = $derived(data.yearly[0]);
	const lastYear = $derived(data.yearly.at(-1)!);
	// The last year drawn is still running while the shown day lies in it.
	const running = $derived(lastYear[0] === Number(data.shown.slice(0, 4)));

	// The two showings off Peru at the same day of their two years.
	function ninoSaid(k: number): string[] {
		const out: string[] = [];
		for (const pair of [...data.peru].reverse()) {
			const start = Date.UTC(pair.first, 0, 1);
			const day = new Date(start + k * 86_400_000).toISOString().slice(0, 10);
			const near = pair.points.find(
				([d]) => Math.abs(Date.parse(d) - Date.parse(day)) <= 4 * 86_400_000
			);
			const name = `${shortDay(day)} ${day.slice(0, 4)}`;
			out.push(near ? words.read.degrees(name, signed(near[1])) : words.read.none(name));
		}
		return out;
	}

	// One day of the ring, in every year that reached it.
	const shareOn = (points: [number, number][], day: number) => {
		const [d, v] =
			points[
				nearestIndex(
					points.map((p) => p[0]),
					day
				)
			];
		return Math.abs(d - day) <= 4 ? v : null;
	};
	function seasonSaid(i: number): string[] {
		const day = i + 1;
		const all = Object.entries(data.seasons)
			.map(([year, points]) => [year, shareOn(points, day)] as const)
			.filter((one): one is readonly [string, number] => one[1] !== null);
		const out = [dayOfAnyYear(day)];
		const year = newest?.year ?? '';
		const now = all.find(([y]) => y === year);
		out.push(now ? words.read.share(year, now[1].toFixed(1)) : words.read.none(year));
		if (all.length) {
			const least = all.reduce((a, b) => (b[1] < a[1] ? b : a));
			const most = all.reduce((a, b) => (b[1] > a[1] ? b : a));
			out.push(
				words.read.least(least[0], least[1].toFixed(1)),
				words.read.most(most[0], most[1].toFixed(1))
			);
		}
		return out;
	}
	// Where the dot stands on the ring: the newest year's line, or the one before where it ends.
	function seasonPlace(i: number) {
		const day = i + 1;
		const v =
			shareOn(data.seasons[newest?.year ?? ''] ?? [], day) ??
			shareOn(data.seasons[lead?.year ?? ''] ?? [], day) ??
			0;
		const q = (day / 365.25) * 2 * Math.PI;
		return { x: (radius(v) * Math.sin(q) + 164) / 328, y: (160 - radius(v) * Math.cos(q)) / 320 };
	}
	const seasonFind = (x: number, y: number) => {
		const turn = Math.atan2(x * 328 - 164, 160 - y * 320) / (2 * Math.PI);
		return Math.min(364, Math.floor((turn < 0 ? turn + 1 : turn) * 365));
	};

	const caption = $derived(
		view === 'strength'
			? words.captions.strength(longDay(data.shown))
			: view === 'seasons'
				? words.captions.seasons(rings[0]?.year ?? '', lead?.year ?? '') +
					(newest && lead !== newest ? words.captions.newYear(newest.year) : '')
				: view === 'nino' && !data['el-nino']['under-way']
					? words.captions.ninoNot
					: words.captions[view === 'nino' ? 'nino' : view]
	);
</script>

<div class="pf-display">
	<div class="tabs" role="tablist" aria-label={words.views.name}>
		{#each VIEWS as one, k (one)}
			<button
				type="button"
				role="tab"
				id="pf-view-{one}"
				aria-selected={view === one}
				aria-controls="pf-panel"
				tabindex={view === one ? 0 : -1}
				onclick={() => (picked = one)}
				onkeydown={(event) => key(event, k)}
			>
				{words.views[one]}
			</button>
		{/each}
	</div>
	<div id="pf-panel" role="tabpanel" aria-labelledby="pf-view-{view}">
		<div class="view">
			{#if view === 'strength'}
				<div class="dial">
					<svg viewBox="-94 -94 188 188" role="img" aria-label="{share} {words.ofTheOcean}">
						<circle r="74" fill="none" stroke="#cfe6ef" stroke-opacity=".1" stroke-width="11" />
						{#each segments as one (one.name)}
							<path d={one.d} fill="none" stroke={one.colour} stroke-width="11" />
						{/each}
						<text class="big" y="8">{share}</text>
						<text class="tk mid" y="26">{words.ofTheOcean}</text>
					</svg>
					<ul>
						{#each segments as one (one.name)}
							<li><i style:background={one.colour}></i>{one.name}<b>{percent(one.share)}</b></li>
						{/each}
					</ul>
				</div>
			{:else if view === 'seasons'}
				<Reader
					label={words.read.seasons}
					count={365}
					page={30}
					dot
					place={seasonPlace}
					find={seasonFind}
					say={seasonSaid}
				>
					<svg viewBox="-164 -160 328 320" role="img" aria-label={caption}>
						{#each [10, 30, 50] as v (v)}
							<circle class="guide" r={radius(v)} />
							<text class="tk" x="3" y={-radius(v) - 3}>{v}%</text>
						{/each}
						{#each quarters as one (one.name)}
							<text class="tk mid" x={one.x} y={one.y}>{one.name}</text>
						{/each}
						{#each older as ring, k (ring.year)}
							<path
								class="ring"
								d={path(ring.points)}
								style:opacity={0.35 + (0.6 * k) / rings.length}
							/>
						{/each}
						{#if newest && lead}
							{#if lead !== newest}<path class="now" d={path(lead.points)} />{/if}
							<path class="now" d={path(newest.points)} />
							<circle
								class="dot"
								cx={newest.points.at(-1)![0]}
								cy={newest.points.at(-1)![1]}
								r="5"
							/>
						{/if}
						<text class="big small" y="4">{share}</text>
						<text class="tk mid" y="19">{words.now}</text>
					</svg>
				</Reader>
			{:else if view === 'latitude'}
				<svg viewBox="0 0 326 236" role="img" aria-label={caption}>
					{#each [60, 30, 0, -30, -60] as lat (lat)}
						<path class="grid" d="M62 {zy(lat)}H322" />
						<text class="tk" x="0" y={zy(lat) + 4}
							>{lat ? `${Math.abs(lat)}° ${lat > 0 ? 'N' : 'S'}` : words.equator}</text
						>
					{/each}
					<path
						class="area"
						d="M62 {zonal[0][1]}{path(zonal).replace('M', 'L')}L62 {zonal.at(-1)![1]}Z"
					/>
					<path class="edge" d={path(zonal)} />
					<path class="zero" d="M62 6V214" />
					<circle class="dot" cx={62 + warmest[1] * 92} cy={zy(warmest[0])} r="4" />
					<text class="ca mid" x={62 + warmest[1] * 92} y={zy(warmest[0]) - 22}
						>{signed(warmest[1])} °C</text
					>
					{#each [1, 2] as v (v)}
						<path class="grid" d="M{62 + v * 92} 6V214" />
						<text class="tk mid" x={62 + v * 92} y="230">+{v} °C</text>
					{/each}
					<text class="tk mid" x="62" y="230">{words.baseline}</text>
				</svg>
			{:else if view === 'oceans'}
				<svg viewBox="-163 -122 326 246" role="img" aria-label={caption}>
					{#each [50, 100] as v (v)}
						<circle class="guide" r={petalR(v)} />
						<text class="tk mid" y={petalR(v) + 4}>{v}%</text>
					{/each}
					{#each petals as one (one.key)}
						<path class="petal" d={one.outer} />
						<path class="inner" d={one.inner} />
						<text class="tk" text-anchor={one.anchor} x={one.x} y={one.y}>{one.name}</text>
						<text class="ca" text-anchor={one.anchor} x={one.x} y={one.y + 16}>{one.share}</text>
					{/each}
				</svg>
			{:else}
				<Reader
					label={words.read.nino}
					count={730}
					page={30}
					place={(i) => ({ x: (40 + (i / 730) * 278) / 326 })}
					find={(f) => Math.round(Math.min(729, Math.max(0, ((f * 326 - 40) / 278) * 730)))}
					say={ninoSaid}
				>
					<svg viewBox="0 0 326 236" role="img" aria-label={caption}>
						{#each [0, 2, 4, 6] as v (v)}
							<path class={v ? 'grid' : 'zero'} d="M40 {ny(v)}H322" />
							<text class="tk" x="0" y={ny(v) + 4}>{v ? `+${v} °C` : '0 °C'}</text>
							{#if !v}<text class="tk end" x="322" y={ny(0) + 31}>{words.baseline}</text>{/if}
						{/each}
						<defs>
							<linearGradient id="pf-nino-area" x2="0" y2="1">
								<stop stop-color="#f2b84b" stop-opacity=".45" />
								<stop offset="1" stop-color="#f2b84b" stop-opacity="0" />
							</linearGradient>
						</defs>
						<path class="before" d={path(before.points)} />
						<path
							fill="url(#pf-nino-area)"
							d="{path(current.points)}L{current.points.at(-1)![0]} {ny(0)}L40 {ny(0)}Z"
						/>
						<path class="now" d={path(current.points)} />
						<circle
							class="dot"
							cx={current.points.at(-1)![0]}
							cy={current.points.at(-1)![1]}
							r="4"
						/>
						<text class="ca cool" x="232" y={ny(3.5)}>{before.first}–{before.first + 1}</text>
						<text class="ca warm mid" x={currentName.length > 4 ? 90 : 110} y={ny(5.4)}
							>{currentName}</text
						>
						{#each [0, 181, 365, 546] as d, i (d)}
							<text class="tk" x={40 + (d / 730) * 278} y="230">{month(i % 2 ? 6 : 0)}</text>
						{/each}
					</svg>
				</Reader>
			{/if}
		</div>
		<p class="caption">{caption}</p>
	</div>
	<p class="flow">{words.yearly}</p>
	<Reader
		label={words.read.yearly}
		count={data.yearly.length}
		place={(i) => ({ x: yx(i) / 326 })}
		find={(f) =>
			Math.round(Math.min(1, Math.max(0, (f * 326 - 2) / 316)) * (data.yearly.length - 1))}
		say={(i) => [words.read.share(data.yearly[i][0], data.yearly[i][1].toFixed(1))]}
		rows={1}
	>
		<svg
			viewBox="0 0 326 108"
			role="img"
			aria-label={words.yearlyAlt(
				firstYear[0],
				percent(firstYear[1]),
				lastYear[0],
				percent(lastYear[1]),
				running
			)}
		>
			<defs>
				<linearGradient id="pf-yearly-area" x2="1">
					<stop stop-color="#5f8ea3" stop-opacity=".25" />
					<stop offset="1" stop-color="#f2b84b" stop-opacity=".55" />
				</linearGradient>
				<linearGradient id="pf-yearly-line" gradientUnits="userSpaceOnUse" x1="2" x2="318">
					<stop stop-color="#7fb0c6" />
					<stop offset=".7" stop-color="#a9c0b0" />
					<stop offset="1" stop-color="#f2b84b" />
				</linearGradient>
			</defs>
			<path fill="url(#pf-yearly-area)" d="{path(yearly)}L318 88H2Z" />
			<path fill="none" stroke="url(#pf-yearly-line)" stroke-width="2.2" d={path(yearly)} />
			<circle class="dot" cx="318" cy={yy(lastYear[1])} r="4" />
			<text class="ca end" x="310" y="12"
				>{words.yearShare(lastYear[0], percent(lastYear[1]), running)}</text
			>
			<text class="ca" x="2" y={yy(firstYear[1]) - 12}>{percent(firstYear[1])}</text>
			<text class="tk" x="2" y="104">{firstYear[0]}</text>
			<text class="tk end" x="320" y="104">{lastYear[0]}</text>
		</svg>
	</Reader>
</div>

<style>
	.pf-display {
		padding: 12px 18px;
		border: 1px solid rgb(170 215 235 / 0.22);
		border-radius: 14px;
		background: rgb(5 15 25 / 0.84);
		backdrop-filter: blur(16px) saturate(0.7);
	}
	.tabs {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		margin-block-end: 8px;
	}
	.tabs button {
		min-block-size: 44px;
		padding: 4px 2px;
		border: 0;
		border-block-end: 2px solid transparent;
		background: none;
		color: var(--muted);
		font: inherit;
		font-size: 0.86rem;
		cursor: pointer;
	}
	.tabs button[aria-selected='true'] {
		color: #fff;
		border-block-end-color: #f2b84b;
	}
	.tabs button:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}
	.view {
		/* A least height, not a fixed one: a drawing that is read has the line of what is read above
		   it, and in a fixed box its foot lands on the caption. */
		min-block-size: 236px;
		display: grid;
		align-items: center;
	}
	svg {
		display: block;
		inline-size: 100%;
		block-size: auto;
		max-block-size: 236px;
		overflow: visible;
	}
	.view > svg {
		block-size: 236px;
	}
	.dial {
		display: grid;
		grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
		gap: 14px;
		align-items: center;
	}
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		gap: 9px;
		font-size: 0.86rem;
		color: var(--muted);
	}
	li {
		display: flex;
		align-items: center;
	}
	i {
		inline-size: 9px;
		block-size: 9px;
		border-radius: 50%;
		margin-inline-end: 8px;
	}
	li b {
		margin-inline-start: auto;
		color: #fff;
		font-weight: 300;
		font-size: 1.05rem;
	}
	.caption {
		margin: 10px 0 0;
		min-block-size: 2.8em;
		font-size: 0.85rem;
		line-height: 1.35;
		color: var(--muted);
	}
	.flow {
		margin: 10px 0 0;
		padding-block-start: 10px;
		border-block-start: 1px solid rgb(170 215 235 / 0.16);
		font-size: 0.84rem;
		color: var(--ink);
	}
	text {
		fill: #fff;
	}
	.tk {
		fill: #b9ced8;
		font-size: 12.5px;
	}
	.ca {
		font-size: 14px;
	}
	.big {
		font-size: 34px;
		font-weight: 300;
		text-anchor: middle;
	}
	.big.small {
		font-size: 21px;
	}
	.mid {
		text-anchor: middle;
	}
	.end {
		text-anchor: end;
	}
	.cool {
		fill: #b9d2de;
	}
	.warm {
		fill: #f2b84b;
	}
	.grid,
	.guide {
		fill: none;
		stroke: rgb(207 230 239 / 0.16);
	}
	.guide {
		stroke-dasharray: 2 4;
	}
	.zero {
		fill: none;
		stroke: rgb(207 230 239 / 0.55);
	}
	.ring {
		fill: none;
		stroke: #7fb0c6;
		stroke-width: 1.2;
	}
	.now {
		fill: none;
		stroke: #f2b84b;
		stroke-width: 2.6;
	}
	.before {
		fill: none;
		stroke: #8fb3c4;
		stroke-width: 1.5;
	}
	.edge {
		fill: none;
		stroke: #ffc48f;
		stroke-width: 1.8;
	}
	.area {
		fill: rgb(217 56 60 / 0.4);
	}
	.dot {
		fill: #f2b84b;
	}
	.petal {
		fill: rgb(222 170 88 / 0.5);
		stroke: #deaa58;
		stroke-width: 1.2;
	}
	.inner {
		fill: rgb(224 90 52 / 0.9);
	}
</style>
