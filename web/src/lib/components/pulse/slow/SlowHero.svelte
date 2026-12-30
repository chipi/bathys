<!-- The sea cut open along a line, from the surface to the floor: the small map it is drawn on,
the picture with the deep water's way, its captions and our places, and what chooses the cut, the
colour and the depth. -->
<script lang="ts">
	import ViewSwitch from '../ViewSwitch.svelte';
	import { slow as words } from '#lib/strings/pulse-slow.ts';
	import { month as monthName } from '../front/front.ts';
	import SlowMapDraw from './SlowMapDraw.svelte';
	import { parts, spot, words as wordsIn } from '../chart/spot.ts';
	import {
		colourOf,
		depthAt,
		extremes,
		paintCut,
		PALETTES,
		reading,
		UNMEASURED,
		yOf,
		type Sea
	} from './paint.ts';
	import {
		acrossEquator,
		between,
		OPEN_SEA,
		CUTS,
		floorAlong,
		LAYERS,
		placesAlong,
		section,
		walk,
		type Arrays,
		type Cut,
		type CutName,
		type EquatorPoint,
		type LayerName,
		type Loaded,
		type MonthData,
		type Placed,
		type Point,
		type SlicesData,
		type View
	} from './slow.ts';
	import {
		cutSentence,
		depthSaid,
		monthHeadline,
		nearest,
		oxygenWord,
		whereSaid,
		type Extreme,
		type Found
	} from './words.ts';

	let {
		data,
		month,
		view,
		loaded,
		inset,
		places,
		failed,
		onview,
		onretry,
		own = null
	}: {
		data: SlicesData | null;
		month: MonthData | null;
		view: View;
		loaded: Loaded | null;
		inset: Arrays | null;
		places: Placed[];
		failed: boolean;
		onview: (view: View, keep?: boolean) => void;
		onretry: () => void;
		// The line a reader drew last.
		own?: Point[] | null;
	} = $props();

	let wide = $state(0);
	let tall = $state(0);
	// The line under a reader's pointer, before it is let go.
	let draft = $state.raw<Point[] | null>(null);
	let at = $state<{ x: number; y: number } | null>(null);

	// A line under the pointer is drawn only once the whole globe is here to read it from.
	// What is drawn: the cut and colour that are here, never what was only pressed. A line under the
	// pointer is drawn once the whole globe is here to read it from.
	const shown = $derived.by((): View => {
		if (!loaded) return view;
		const cut = draft && loaded.full ? { name: 'own' as const, line: draft } : loaded.cut;
		return { cut, layer: loaded.layer, upper: view.upper };
	});
	const line = $derived(shown.cut.line);
	const pending = $derived(
		!loaded ||
			(!draft &&
				(loaded.layer !== view.layer ||
					JSON.stringify(loaded.cut.line) !== JSON.stringify(view.cut.line)))
	);
	const width = $derived(Math.round(Math.min(1440, wide || 1440) * (draft ? 0.5 : 1)));
	const height = $derived(Math.round((tall || 550) * (draft ? 0.5 : 1)));
	// The newest month is always named with its year: in January it is the year before's.
	const monthSaid = $derived(month ? monthName(month.month - 1, 'long') : '');
	const monthLong = $derived(month ? `${monthSaid} ${month.year}` : '');

	const sea = $derived.by((): (Sea & { km: number; layer: LayerName }) | null => {
		if (!data || !loaded) return null;
		const grid = loaded;
		const walked = walk(line, width);
		const layer = grid.layer;
		const levels = data.levels;
		const values = grid.arrays[layer === 'month' ? 'difference' : layer];
		const measured = grid.arrays.measured;
		// The newest month along the Equator is the mean across it.
		const read =
			layer === 'month' && shown.cut.name === 'equator'
				? (bytes: Uint8Array) =>
						acrossEquator(bytes, levels.length, walked.points, month!.equator['half-width'])
				: (bytes: Uint8Array) => section(bytes, levels.length, walked.points);
		const scale = layer === 'month' ? month!.encode.month : data.encode[layer];
		return {
			layer,
			levels,
			width,
			points: walked.points,
			km: walked.km,
			values: read(values),
			measured: measured ? read(measured) : null,
			water:
				layer === 'month'
					? {
							values: read(grid.arrays.temperature),
							scale: month!.encode.temperature
						}
					: layer === 'change'
						? {
								values: section(grid.arrays.after, levels.length, walked.points),
								scale: data.encode.temperature
							}
						: null,
			floor: floorAlong(loaded.floor, data['floor-max'], line, width),
			scale,
			measuredFrom: layer === 'month' ? 0.5 : data['measured-from']
		};
	});

	const deepest = $derived(sea ? sea.floor.reduce((a, b) => Math.max(a, b), 0) : 0);
	const bottom = $derived(shown.upper ? 500 : Math.max(6000, deepest * 1.05));
	// The fixed cut along the Equator says what "Under the surface" says of the same month.
	const fixed = (sea: Sea): [Extreme & { x: number }, Extreme & { x: number }] => {
		const point = ({ lon, depth, value, temperature }: EquatorPoint) => {
			const away = sea.points.map((p) => Math.abs(((p[1] - lon + 540) % 360) - 180));
			const x = away.indexOf(Math.min(...away));
			const where = words.longitude(lon);
			return { value, depth, temperature, where, x, point: [0, lon] as Point };
		};
		return [point(month!.equator.cool), point(month!.equator.warm)];
	};

	const found = $derived.by((): (Found & { lowX: number; highX: number }) | null => {
		if (!sea || draft) return null;
		const [low, high] =
			sea.layer === 'month' && shown.cut.name === 'equator' ? fixed(sea) : extremes(sea, bottom);
		return {
			km: sea.km,
			deepest,
			land: sea.floor.filter((f) => f < 30).length / sea.width,
			low,
			high,
			lowX: (low as { x?: number } | null)?.x ?? 0,
			highX: (high as { x?: number } | null)?.x ?? 0
		};
	});

	let canvas = $state<HTMLCanvasElement>();
	$effect(() => {
		if (!canvas || !sea) return;
		const painted = paintCut(sea, sea.layer, bottom, height);
		canvas.width = sea.width;
		canvas.height = height;
		canvas.getContext('2d')!.putImageData(new ImageData(painted, sea.width, height), 0, 0);
	});

	// The overlay is drawn in the pixels of the picture as the page shows it.
	const W = $derived(wide || 1440);
	const H = $derived(tall || 550);
	const y = (depth: number) => yOf(depth, bottom, H);
	const depths = $derived(
		shown.upper
			? [50, 100, 200, 300, 400]
			: bottom > 7000
				? [1000, 2000, 4000, 6000, 8000, 10000]
				: [200, 1000, 2000, 4000]
	);

	const points = $derived(walk(line, 400).points);
	const atShare = (i: number) => ((i + 0.5) / points.length) * W;
	const crossing = (from: number, test: (p: Point) => number) => {
		for (let i = Math.max(1, from); i < points.length; i++) {
			const a = test(points[i - 1]);
			const b = test(points[i]);
			if (a * b <= 0 && Math.abs(a - b) < 90) return i;
		}
		return -1;
	};
	const marks = $derived.by(() => {
		const out: { x: number; name: string }[] = [];
		const names: { x: number; name: string }[] = [];
		const first = crossing(1, (p) => p[0]);
		// A line along the Equator crosses it nowhere in particular.
		if (first > 0 && shown.cut.name !== 'equator')
			out.push({ x: atShare(first), name: words.marks.equator });
		if (shown.cut.name === 'world') {
			const africa = crossing(1, (p) => p[1] - 20);
			const australia = crossing(africa + 1, (p) => p[1] - 135);
			const turn = crossing(australia + 1, (p) => p[1] + 140);
			const second = crossing(turn + 1, (p) => p[0]);
			if (africa > 0) out.push({ x: atShare(africa), name: words.marks.africa });
			if (australia > 0) out.push({ x: atShare(australia), name: words.marks.australia });
			if (second > 0) out.push({ x: atShare(second), name: words.marks.equator });
			if (africa > 0 && turn > 0) {
				names.push(
					{ x: atShare(africa / 2), name: words.marks.atlantic },
					{ x: atShare((africa + turn) / 2), name: words.marks.southern },
					{ x: atShare((turn + points.length) / 2), name: words.marks.pacific }
				);
			}
		}
		return { ticks: out, names };
	});

	// The deep water's way, simplified: along the picture and down to a depth.
	const WAY: [number, number][] = [
		[0.036, 700],
		[0.083, 1750],
		[0.181, 2300],
		[0.292, 2600],
		[0.389, 2050],
		[0.486, 2700],
		[0.597, 2300],
		[0.694, 3000],
		[0.792, 2850],
		[0.882, 2500],
		[0.953, 2050]
	];
	const way = $derived(
		shown.cut.name === 'world' && !shown.upper && sea?.layer === 'oxygen'
			? WAY.map(([x, d]) => [x * W, y(d)])
			: []
	);
	const wayPath = $derived(
		way.reduce((s, [a, b], i) => {
			if (!i) return `M${a.toFixed(1)} ${b.toFixed(1)}`;
			const [u, v] = way[i - 1];
			const m = ((u + a) / 2).toFixed(1);
			return `${s}C${m} ${v.toFixed(1)} ${m} ${b.toFixed(1)} ${a.toFixed(1)} ${b.toFixed(1)}`;
		}, '')
	);
	const arrows = $derived(
		way.length
			? [2, 4, 6, 8, 10].map((i) => {
					const [a, b] = way[i - 1];
					const [c, d] = way[i];
					return { x: c, y: d, turn: (Math.atan2((d - b) * 0.6, c - a) * 180) / Math.PI };
				})
			: []
	);

	// Each caption: its dot (share of the width, depth) and where its words stand.
	const captions = $derived.by(() => {
		if (!data || shown.upper || shown.layer !== 'oxygen') return [];
		const c = words.captions;
		const left = nearest(data.deep.alaska / data.deep.greenland, words.fractions);
		const all: Partial<
			Record<CutName | 'own', [number, number, number, number, readonly string[]][]>
		> = {
			world: [
				[0.067, 1250, 0.122, 560, c.sinks],
				[0.431, 2350, 0.444, 1050, c.flows],
				[0.939, 2150, 0.772, 3900, c.left(left)]
			],
			atlantic: [
				[0.067, 1250, 0.122, 620, c.sinksShort],
				[0.389, 3000, 0.486, 1500, c.breathes]
			],
			pacific: [
				[0.208, 820, 0.229, 2350, c.little],
				[0.833, 300, 0.701, 1500, c.south]
			],
			indian: [
				[0.104, 500, 0.229, 2300, c.arabian],
				[0.694, 3000, 0.569, 1700, c.fromSouth]
			]
		};
		return (all[shown.cut.name] ?? []).map(([x, depth, tx, down, [title, sub]]) => ({
			x: x * W,
			y: y(depth),
			tx: Math.min(tx * W, W - 300),
			ty: y(down),
			title,
			sub
		}));
	});

	const along = $derived(draft ? { put: [], near: 0 } : placesAlong(places, points, W));

	const palette = $derived(PALETTES[shown.layer]);
	const legend = $derived.by(() => {
		const chip = (value: number, label: string) => ({
			colour: `rgb(${colourOf(palette, value).map(Math.round).join(' ')})`,
			label
		});
		const l = words.legend;
		// The atlas holds nothing below its deepest level: the key says so where the cut goes deeper.
		const floorOfAtlas = data?.levels.at(-1) ?? Infinity;
		const below =
			bottom > floorOfAtlas && deepest > floorOfAtlas
				? [
						{
							colour: `rgb(${UNMEASURED.join(' ')})`,
							label: l.below(floorOfAtlas.toLocaleString('en-US'))
						}
					]
				: [];
		if (shown.layer === 'oxygen') {
			return [chip(340, l.oxygen[0]), chip(100, l.oxygen[1]), chip(10, l.oxygen[2]), ...below];
		}
		if (shown.layer === 'temperature') {
			return [...[0, 10, 20, 30].map((v) => chip(v, l.degrees(v))), ...below];
		}
		if (shown.layer === 'salt') {
			return [...[33.5, 35, 36.4, 39].map((v) => chip(v, l.salt(v))), ...below];
		}
		const [cold, warm, more] = shown.layer === 'change' ? [1, 1, 2.2] : [4, 4, 8];
		const unmeasured = { colour: `rgb(${UNMEASURED.join(' ')})`, label: l.unmeasured };
		return [
			chip(-cold, l.cooler(cold)),
			chip(0, shown.layer === 'change' ? l.unchanged : l.usual),
			chip(warm, l.warmer(warm)),
			chip(more, l.warmer(more)),
			unmeasured
		];
	});

	const layerName = (layer: LayerName) =>
		layer === 'month' ? words.against(monthLong) : words.layers[layer];
	const colourSaid = $derived(
		shown.layer === 'month'
			? month
				? words.says.month(monthLong, monthSaid, ...month.usual)
				: ''
			: words.says[shown.layer]
	);
	const sentence = $derived(
		found ? cutSentence(shown.layer, found, shown.upper, { name: monthSaid, long: monthLong }) : ''
	);

	// The mark at the cut's extreme: the least oxygen, or the warmest against what it is set by.
	const pointed = $derived.by(() => {
		if (!found || !sea) return null;
		if (sea.layer === 'oxygen' && found.low && found.low.value < 120) {
			return { x: found.lowX, depth: found.low.depth, name: words.least };
		}
		if (sea.layer === 'month' && found.high && found.high.value >= 2) {
			return { x: found.highX, depth: found.high.depth, name: words.warmest };
		}
		return null;
	});

	const pointedX = $derived(pointed && sea ? (pointed.x / sea.width) * W : 0);

	// What is read stands where there are no words, and its upright line breaks off at them.
	let cut = $state<HTMLDivElement>();
	let tip = $state<HTMLDivElement>();
	let free = $state({ left: 0, top: 0 });
	let cross = $state('');
	$effect(() => {
		if (!at || !probe || !cut) return;
		const frame = cut.getBoundingClientRect();
		const boxes = wordsIn(cut, frame).map((w) => w.box);
		cross = parts(at.x, H, boxes)
			.map(([top, bottom]) => `M${at!.x} ${top}V${bottom}`)
			.join('');
		if (!tip) return;
		const size = { width: tip.offsetWidth, height: tip.offsetHeight };
		const room = {
			width: frame.width,
			height: frame.height,
			from: 64 - frame.top,
			to: window.innerHeight - frame.top
		};
		free = spot(room, size, at.x, at.y, boxes);
	});

	const probe = $derived.by(() => {
		if (!at || !sea) return null;
		const x = Math.min(sea.width - 1, Math.max(0, Math.floor((at.x / W) * sea.width)));
		const depth = depthAt(at.y, bottom, H);
		const point = sea.points[x];
		const p = words.picture;
		if (depth >= sea.floor[x]) {
			const title = sea.floor[x] < 30 ? p.land : p.floor(depthSaid(sea.floor[x]));
			return { point, title, detail: whereSaid(point) };
		}
		const found = reading(sea, x, depth);
		const v = found.value;
		const difference = () => {
			const month = sea.layer === 'month';
			const said = v < 0 ? (month ? p.coolerUsual : p.cooler) : month ? p.warmerUsual : p.warmer;
			return (month ? p.was : p.after)(found.temperature!.toFixed(1), said(Math.abs(v).toFixed(1)));
		};
		const word =
			depth > sea.levels.at(-1)!
				? p.below
				: found.shown < 0.5
					? p.none
					: sea.layer === 'oxygen'
						? oxygenWord(v)
						: sea.layer === 'temperature'
							? p.degrees(v.toFixed(1))
							: sea.layer === 'salt'
								? p.salt(v.toFixed(1))
								: difference();
		const value =
			sea.layer === 'oxygen' && found.shown >= 0.5 ? `${p.oxygen(v.toFixed(0))} · ` : '';
		return { point, title: p.at(depthSaid(depth), word), detail: value + whereSaid(point) };
	});

	function point(event: PointerEvent) {
		const box = (event.currentTarget as Element).getBoundingClientRect();
		at = { x: event.clientX - box.left, y: event.clientY - box.top };
	}
	function key(event: KeyboardEvent) {
		if (event.key === 'Escape') {
			at = null;
			return;
		}
		const by = {
			ArrowLeft: [-W / 40, 0],
			ArrowRight: [W / 40, 0],
			ArrowUp: [0, -H / 20],
			ArrowDown: [0, H / 20]
		}[event.key];
		if (!by) return;
		event.preventDefault();
		const from = at ?? { x: W / 2, y: H / 3 };
		at = {
			x: Math.min(W - 1, Math.max(0, from.x + by[0])),
			y: Math.min(H - 1, Math.max(0, from.y + by[1]))
		};
	}

	const relief = $derived(
		inset && data
			? {
					height: inset.height,
					rows: data.layers.inset[0].shape[0],
					cols: data.layers.inset[0].shape[1]
				}
			: null
	);
	const mapColour = $derived.by(() => {
		if (!data || !inset) return null;
		const grid = loaded;
		const layer = grid?.layer;
		if (!grid || !layer || layer === 'oxygen') {
			// The oxygen at 400 m, a degree a value.
			return (lat: number, lon: number) => {
				const j = Math.min(145, Math.max(0, Math.floor(72 - lat)));
				const i = (((Math.floor(lon + 180) % 360) + 360) % 360) as number;
				return colourOf(PALETTES.oxygen, inset.oxygen[j * 360 + i] * data.encode.oxygen.step);
			};
		}
		const scale = layer === 'month' ? month!.encode.month : data.encode[layer];
		const values = grid.arrays[layer === 'month' ? 'difference' : layer];
		const { measured } = grid.arrays;
		const level = data.levels.indexOf(layer === 'change' || layer === 'month' ? 100 : 0);
		const from = layer === 'month' ? 0.5 : data['measured-from'];
		return (lat: number, lon: number) => {
			if (measured && between(measured, level, [lat, lon]) / 255 <= from) return null;
			return colourOf(PALETTES[layer], scale.off + between(values, level, [lat, lon]) * scale.step);
		};
	});

	function choose(name: CutName | 'own') {
		if (!data) return;
		const line = name === 'own' ? (own ?? OPEN_SEA) : data.lines[name];
		onview({ ...view, cut: { name, line } });
	}
	function drawn(next: Point[], done: boolean, moved?: Cut['moved']) {
		at = null;
		if (!done) {
			draft = next;
			if (!loaded?.full) onview({ ...view, cut: { name: 'own', line: view.cut.line } }, false);
			return;
		}
		draft = null;
		onview({ ...view, cut: { name: 'own', line: next, moved } });
	}
	const ends = $derived(
		shown.cut.name === 'own'
			? [whereSaid(line[0]), whereSaid(line.at(-1)!)]
			: words.ends[shown.cut.name]
	);
</script>

<section class="ps-hero" aria-labelledby="ps-head">
	<div class="sky">
		<div class="say">
			<ViewSwitch current="slow" />
			<h1 id="ps-head">
				{shown.layer === 'month' && month ? monthHeadline(found, monthLong) : words.headline}
			</h1>
		</div>
		<div class="inset">
			<SlowMapDraw
				{relief}
				colour={mapColour}
				line={draft ?? view.cut.line}
				probe={probe?.point ?? null}
				ondraw={drawn}
				oncancel={() => (draft = null)}
			/>
			<p class="how">{words.map.how}</p>
		</div>
	</div>

	<div class="cut" bind:this={cut} bind:clientWidth={wide} bind:clientHeight={tall}>
		<canvas bind:this={canvas} aria-hidden="true"></canvas>
		<!-- A picture that is read with the pointer or the arrow keys. -->
		<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
		<svg
			viewBox="0 0 {W} {H}"
			role="application"
			aria-describedby="ps-about"
			tabindex="0"
			aria-label={words.picture.alt(words.cuts[shown.cut.name], layerName(shown.layer))}
			onpointermove={point}
			onpointerdown={point}
			onpointerleave={() => (at = null)}
			onkeydown={key}
			onblur={() => (at = null)}
		>
			{#each depths as depth (depth)}
				{#if y(depth) < H - 30}
					<path class="grid" d="M0 {y(depth)}H{W}" />
					<text class="tick" x="14" y={y(depth) - 6}>{depth.toLocaleString('en-US')} m</text>
				{/if}
			{/each}
			{#each marks.names as { x, name } (name)}
				<text class="ocean" {x} y="50" text-anchor="middle">{name}</text>
			{/each}
			{#if way.length}
				<path class="way" d={wayPath} />
				{#each arrows as arrow (arrow.x)}
					<path
						class="arrow"
						d="M-9 -5L0 0L-9 5"
						transform="translate({arrow.x} {arrow.y}) rotate({arrow.turn})"
					/>
				{/each}
			{/if}
			<g class="captions">
				{#each captions as c (c.title)}
					<path
						d="M{c.x} {c.y}L{c.tx > c.x ? c.tx - 8 : c.tx + 238} {c.ty - 5}H{c.tx > c.x
							? c.tx + 246
							: c.tx}"
					/>
					<circle cx={c.x} cy={c.y} r="3.8" />
					<text class="ca" x={c.tx} y={c.ty - 13}>{c.title}</text>
					<text class="cb" x={c.tx} y={c.ty + 14}>{c.sub}</text>
				{/each}
			</g>
			{#if pointed && sea}
				<circle class="ring" cx={pointedX} cy={y(pointed.depth)} r="4" />
				<text
					class="mark"
					x={pointedX + (pointedX > W * 0.68 ? -10 : 10)}
					y={y(pointed.depth) + 4}
					text-anchor={pointedX > W * 0.68 ? 'end' : 'start'}>{pointed.name}</text
				>
			{/if}
			{#each along.put as { place, x, left, long } (place.id)}
				<a href={place.href} class="place" aria-label={place.name}>
					<path d="M{x} 0V8" />
					<rect x={left} y="0" width={Math.max(44, long)} height="44" />
					<circle cx={x} cy="3" r="3.5" />
					<text x={left} y="23">{place.name}</text>
				</a>
			{/each}
			<text class="end" x="16" y={H - 14}>{ends[0]}</text>
			<text class="end" x={W - 16} y={H - 14} text-anchor="end">{ends[1]}</text>
			{#if at && probe}
				<path class="cross" d={cross} />
				<circle class="dot" cx={at.x} cy={at.y} r="4" />
			{/if}
		</svg>
		{#each marks.ticks as { x, name }, i (i)}
			<span class="above" style:inset-inline-start="{x}px">{name}</span>
		{/each}
		{#if at && probe}
			<div
				bind:this={tip}
				class="tip"
				style:inset-inline-start="{free.left}px"
				style:inset-block-start="{free.top}px"
			>
				<b>{probe.title}</b><br />{probe.detail}
			</div>
		{/if}
		<p class="vh" aria-live="polite">{at && probe ? `${probe.title}. ${probe.detail}` : ''}</p>
		<div class="wait" role="status">
			{#if failed}
				<p>{words.failed}</p>
				<button type="button" onclick={onretry}>{words.retry}</button>
			{:else if pending}
				<p>{words.loading}</p>
			{/if}
		</div>
	</div>

	<div class="legend">
		<ul class="key">
			{#each legend as item (item.label)}
				<li><i style:background={item.colour}></i>{item.label}</li>
			{/each}
		</ul>
	</div>
	<div class="choices">
		<div class="bar">
			<span class="row-name" aria-hidden="true">{words.rows.cut}</span>
			<nav aria-label={words.cuts.name}>
				{#each [...CUTS, 'own'] as const as name (name)}
					<button type="button" aria-pressed={view.cut.name === name} onclick={() => choose(name)}
						>{words.cuts[name]}</button
					>
				{/each}
			</nav>
			<p>
				{shown.upper ? words.openingUpper : words.opening}
				{shown.layer === 'month' && shown.cut.name === 'equator' ? words.equatorMean : ''}
				{colourSaid}
				{way.length ? words.path : ''}
				{words.touch}
				{shown.layer === 'change' || shown.layer === 'month' || !data
					? ''
					: words.averages(...data.years[shown.layer])}
				{along.near > along.put.length ? words.placesShown(along.put.length, along.near) : ''}
			</p>
		</div>
		<div class="bar second">
			<span class="row-name" aria-hidden="true">{words.rows.colour}</span>
			<nav aria-label={words.layers.name}>
				{#each LAYERS as layer (layer)}
					{#if layer !== 'month' || month}
						<button
							type="button"
							aria-pressed={view.layer === layer}
							onclick={() => onview({ ...view, layer })}>{layerName(layer)}</button
						>
					{/if}
				{/each}
			</nav>
			<span class="row-name depth" aria-hidden="true">{words.rows.depth}</span>
			<nav aria-label={words.depths.name}>
				<button
					type="button"
					aria-pressed={!view.upper}
					onclick={() => onview({ ...view, upper: false })}>{words.depths.floor}</button
				>
				<button
					type="button"
					aria-pressed={view.upper}
					onclick={() => onview({ ...view, upper: true })}>{words.depths.upper}</button
				>
			</nav>
		</div>
		<div class="bar third">
			<p class="sentence" id="ps-about" aria-live="polite">
				{sentence}
				{shown.cut.moved ? words.about.moved[shown.cut.moved] : ''}
			</p>
		</div>
	</div>
	{#if captions.length || marks.ticks.length}
		<ul class="told">
			{#if marks.ticks.length}
				<li>
					{words.runs(
						[...marks.ticks, ...marks.names]
							.sort((a, b) => a.x - b.x)
							.map((m) => m.name)
							.join(', ')
					)}
				</li>
			{/if}
			{#each captions as c (c.title)}<li><b>{c.title}</b> {c.sub}</li>{/each}
		</ul>
	{/if}
</section>

<style>
	.ps-hero {
		color: #fff;
	}
	.sky {
		position: relative;
		display: flex;
		justify-content: space-between;
		gap: 28px;
		min-block-size: 236px;
		padding-inline: var(--pf-edge) 28px;
		background: linear-gradient(#0a2f50, #1f6a94 60%, #7fc0d8);
	}
	.say {
		padding-block-start: 10px;
	}
	h1 {
		margin: 8px 0 0;
		font-size: 2.85rem;
		line-height: 1.05;
		font-weight: 300;
		text-shadow: 0 0 18px #0a3a5c;
	}
	.inset {
		flex: 0 0 330px;
		padding-block-start: 22px;
	}
	.how {
		margin: 6px 0 2rem;
		padding: 5px 9px;
		border-radius: 6px;
		background: rgb(6 38 70 / 0.86);
		color: #fff;
		font-size: 0.78rem;
		line-height: 1.35;
	}
	.cut {
		position: relative;
		block-size: 550px;
		border-block-start: 1.4px solid rgb(255 255 255 / 0.85);
		background: #0d4a75;
	}
	canvas,
	svg {
		position: absolute;
		inset: 0;
		inline-size: 100%;
		block-size: 100%;
	}
	svg:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: -3px;
	}
	svg {
		touch-action: pan-y;
	}
	text {
		fill: #fff;
		paint-order: stroke;
		stroke: rgb(6 44 76 / 0.75);
		stroke-width: 3px;
	}
	.grid {
		fill: none;
		stroke: rgb(230 247 255 / 0.13);
	}
	.tick {
		fill: #dcecf5;
		font-size: 11.5px;
	}
	.ocean {
		font-size: 15px;
		letter-spacing: 0.02em;
	}
	.way {
		fill: none;
		stroke: rgb(255 255 255 / 0.85);
		stroke-width: 1.6;
		stroke-dasharray: 1 7;
		stroke-linecap: round;
	}
	.arrow {
		fill: none;
		stroke: #fff;
		stroke-width: 1.8;
	}
	.captions path {
		fill: none;
		stroke: rgb(255 255 255 / 0.7);
	}
	.captions circle,
	.dot {
		fill: #fff;
	}
	.ca {
		font-size: 14px;
	}
	.cb {
		fill: #d3e2e9;
		font-size: 12px;
	}
	.ring {
		fill: none;
		stroke: #fff;
		stroke-width: 1.6;
	}
	.mark,
	.end {
		font-size: 13px;
	}
	.place rect {
		fill: transparent;
	}
	.place:hover text {
		fill: var(--accent);
	}
	.place path {
		stroke: #fff;
	}
	.place circle {
		fill: var(--accent);
	}
	.place text {
		font-size: 13px;
	}
	.place:focus-visible text {
		text-decoration: underline;
	}
	/* The reading's marks take no click from a place's name under them. */
	.cross,
	.dot,
	.ring,
	.mark {
		pointer-events: none;
	}
	.cross {
		stroke: rgb(255 255 255 / 0.5);
	}
	.above {
		position: absolute;
		inset-block-end: 100%;
		translate: -50% 0;
		padding-block-end: 6px;
		color: #06263f;
		font-size: 11.5px;
		inline-size: max-content;
		max-inline-size: min(100%, 36ch);
		pointer-events: none;
	}
	.above::after {
		content: '';
		position: absolute;
		inset-block-end: 0;
		inset-inline-start: 50%;
		block-size: 6px;
		border-inline-start: 1px solid #fff;
	}
	.tip {
		position: absolute;
		padding: 8px 12px;
		border: 1px solid rgb(200 235 250 / 0.4);
		border-radius: 10px;
		background: rgb(6 38 70 / 0.92);
		font-size: 0.86rem;
		line-height: 1.4;
		white-space: nowrap;
		pointer-events: none;
	}
	.tip b {
		font-weight: 500;
		font-size: 1rem;
	}
	.wait {
		position: absolute;
		inset-block-start: 40%;
		inset-inline: 0;
		display: grid;
		justify-items: center;
		text-align: center;
		pointer-events: none;
	}
	.wait p,
	.wait button {
		margin: 0;
		padding: 4px 14px;
		background: rgb(6 38 70 / 0.86);
		color: #fff;
		pointer-events: auto;
	}
	.legend {
		padding: 10px var(--pf-edge) 4px;
		background: #071d35;
		color: #cfe3ee;
	}
	.choices {
		display: flex;
		flex-direction: column;
		background: #071d35;
	}
	.row-name {
		min-inline-size: 4.5em;
		color: #8fb0c6;
		font-size: 0.8rem;
	}
	.told {
		display: none;
	}
	.bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: flex-start;
		gap: 8px 40px;
		padding: 10px var(--pf-edge);
		background: #071d35;
		color: #cfe3ee;
		font-size: 0.9rem;
	}
	.bar p {
		margin: 0;
		max-inline-size: 78ch;
	}
	.second,
	.third {
		border-block-start: 1px solid rgb(170 215 235 / 0.12);
	}
	nav {
		display: flex;
		flex-wrap: wrap;
		gap: 0 24px;
	}
	button:hover {
		color: var(--accent);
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
		font-size: 1rem;
		cursor: pointer;
	}
	button[aria-pressed='true'] {
		color: #fff;
		border-block-end-color: var(--accent);
	}
	button:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}
	.sentence {
		min-block-size: 3em;
		color: #fff;
		line-height: 1.5;
	}
	.key {
		display: flex;
		flex-wrap: wrap;
		gap: 6px 18px;
		margin: 0;
		padding: 0;
		list-style: none;
		font-size: 0.85rem;
	}
	.key i {
		border: 1px solid rgb(255 255 255 / 0.55);
		display: inline-block;
		inline-size: 11px;
		block-size: 11px;
		margin-inline-end: 7px;
		border-radius: 3px;
	}
	@media (max-width: 899px) {
		.sky {
			flex-direction: column;
			gap: 8px;
			padding-inline: var(--pf-edge);
		}
		h1 {
			font-size: 2rem;
		}
		/* The switch stands as high as on the other views. */
		.say {
			padding-block-start: 0;
		}
		.inset {
			flex: none;
			padding-block-start: 4px;
		}
		.how {
			margin-block-end: 24px;
		}
		.cut {
			block-size: 340px;
		}
		/* The three rows of choices stand together under the picture, so that it stays in view while
		   a reader chooses; what is said of it follows. */
		.bar {
			display: contents;
		}
		.row-name,
		.choices nav,
		.choices p {
			margin-inline: var(--pf-edge);
		}
		.row-name {
			order: 1;
			margin-block-start: 4px;
		}
		.bar:first-child .row-name,
		.bar:first-child nav {
			order: 1;
		}
		.second .row-name,
		.second nav {
			order: 2;
		}
		.second .depth,
		.second nav:last-of-type {
			order: 3;
		}
		.sentence {
			order: 4;
		}
		.bar:first-child p {
			order: 6;
			padding-block: 8px 12px;
		}
		/* The picture is too narrow for captions on it: they are told under it. */
		.captions,
		.ocean,
		.above {
			display: none;
		}
		.told {
			display: grid;
			gap: 8px;
			margin: 0;
			padding: 12px var(--pf-edge);
			list-style: none;
			background: #071d35;
			color: #cfe3ee;
			font-size: 0.9rem;
		}
		.told b {
			color: #fff;
			font-weight: 500;
		}
		.tip {
			white-space: normal;
			max-inline-size: 60%;
		}
	}
</style>
