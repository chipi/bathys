<!-- Today's strong heatwaves: how each grew through the year, or all of them by how long they have
lasted and how large they were. -->
<script lang="ts">
	import { eventAddress } from '#lib/address.ts';
	import { front as words } from '#lib/strings/pulse-front.ts';
	import {
		areaName,
		countWords,
		daysBetween,
		longDay,
		million,
		month,
		monthsFrom,
		type PulseData,
		type PulseEvent
	} from './front.ts';

	let { data }: { data: PulseData } = $props();

	const VIEWS = ['river', 'all'] as const;
	let view = $state<(typeof VIEWS)[number]>('river');
	let width = $state(1160);
	let read = $state<PulseEvent | null>(null);

	// The twelve months the rows above share, to the last day held.
	const start = $derived(data.seas.days[0]);
	const length = $derived(daysBetween(start, data.seas.days.at(-1)!) + 1);
	const place = $derived((day: string) => Math.max(0, daysBetween(start, day)));
	const height = $derived(width < 700 ? 300 : 420);

	const SHADES = [
		'#c9413f',
		'#e08a4b',
		'#d8a35c',
		'#d9703f',
		'#b9573f',
		'#e6b877',
		'#c98350',
		'#a9483f',
		'#d99a68',
		'#c46a45',
		'#ecc48f',
		'#b5713f',
		'#d2834f',
		'#9c4a4a'
	];

	const name = (event: PulseEvent) => areaName(event.name ?? '');
	const about = (event: PulseEvent) =>
		words.strong.one(name(event), event.days, million(event.area));

	// Each of the largest day by day, from its "since" day: straight between the days held of it,
	// then smoothed. Before that day it has no width; from it on, at least a hairline.
	const layers = $derived.by(() => {
		const largest = [...data.events].sort((a, b) => b.area - a.area).slice(0, 14);
		return largest.map((event) => {
			const raw = new Array<number>(length).fill(0);
			const since = place(event.since);
			const points = event.series.map(([d, a]) => [place(d), a]);
			for (let k = 0; k < points.length; k++) {
				const [from, a] = points[k];
				const [to, b] = points[k + 1] ?? [from, a];
				for (let i = from; i <= to && i < length; i++) {
					raw[i] = to === from ? a : a + ((b - a) * (i - from)) / (to - from);
				}
			}
			const values = raw.map((_, i) => {
				if (i < since) return 0;
				let sum = 0;
				let weights = 0;
				for (let q = -5; q <= 5; q++) {
					if (raw[i + q] !== undefined) {
						sum += raw[i + q] * (6 - Math.abs(q));
						weights += 6 - Math.abs(q);
					}
				}
				return sum / weights;
			});
			return { event, since, values };
		});
	});

	const HAIR = 0.8;
	const river = $derived.by(() => {
		const order: typeof layers = [];
		layers.forEach((one, i) => (i % 2 ? order.unshift(one) : order.push(one)));
		const sum = Array.from({ length }, (_, i) => order.reduce((a, l) => a + l.values[i], 0));
		const scale = (height - 60) / Math.max(1, ...sum);
		const tall = (l: (typeof layers)[number], i: number) =>
			i < l.since ? 0 : Math.max(HAIR, l.values[i] * scale);
		const base = Array.from(
			{ length },
			(_, i) => height / 2 - order.reduce((a, l) => a + tall(l, i), 0) / 2
		);
		const x = (i: number) => (i / (length - 1)) * width;
		return order.map((one) => {
			const low = [...base];
			one.values.forEach((_, i) => (base[i] += tall(one, i)));
			const high = [...base];
			const points = (a: number[]) =>
				a.slice(one.since).map((v, i) => `${x(one.since + i).toFixed(1)} ${v.toFixed(1)}`);
			const rank = layers.indexOf(one);
			const label = name(one.event);
			const days = words.strong.days(one.event.days);
			// A name stands in a stream only where it fits there whole.
			const half = Math.ceil(((label.length * 7.6 + 12) / 2 / width) * (length - 1));
			let best = { room: 0, at: 0, y: 0 };
			for (let i = half; i < length - half; i++) {
				let upper = -Infinity;
				let lower = Infinity;
				for (let q = i - half; q <= i + half; q++) {
					upper = Math.max(upper, low[q]);
					lower = Math.min(lower, high[q]);
				}
				if (lower - upper > best.room)
					best = { room: lower - upper, at: i, y: (upper + lower) / 2 };
			}
			return {
				event: one.event,
				rank,
				colour: SHADES[rank],
				d: `M${points(low).join('L')}L${points(high).reverse().join('L')}Z`,
				label:
					best.room >= 18
						? { x: x(best.at), y: best.y, name: label, days, two: best.room > 36 }
						: null
			};
		});
	});

	// Days on a straight scale; each circle's area is the sea it covered at its peak.
	const circles = $derived.by(() => {
		const narrow = width < 700;
		const k = Math.max(0.42, width / 1160);
		const most = Math.max(250, ...data.events.map((e) => e.days));
		const radius = (km2: number) => Math.sqrt(km2 / 1e6) * 15.5 * k;
		const right = Math.max(10, ...data.events.map((e) => radius(e.area)));
		const x = (d: number) => 10 + (d / most) * (width - 10 - right);
		const high = narrow ? 340 : 440;
		const made = [...data.events]
			.sort((a, b) => b.area - a.area)
			.map((event) => ({
				event,
				x: x(event.days),
				y: high / 2 - 14,
				r: Math.max(2.5, radius(event.area))
			}));
		for (let turn = 0; turn < 400; turn++) {
			for (let a = 0; a < made.length; a++) {
				for (let b = a + 1; b < made.length; b++) {
					const p = made[a];
					const q = made[b];
					const dx = q.x - p.x;
					const dy = q.y - p.y || ((b % 2) - 0.5) * 0.1;
					const need = p.r + q.r + 3;
					const apart = Math.hypot(dx, dy);
					if (apart < need) {
						const push = (need - apart) * (dy < 0 ? -1 : 1);
						const share = p.r / (p.r + q.r);
						q.y += push * share * 0.7;
						p.y -= push * (1 - share) * 0.7;
					}
				}
			}
		}
		return {
			high,
			made,
			reference: radius(1e6),
			ticks: [0, 50, 100, 150, 200, 250].map((d) => ({ d, x: x(d) }))
		};
	});

	const COLOURS = ['#deaa58', '#e77034', '#d9383c', '#a02463'];
	const months = $derived(
		monthsFrom(start, data.seas.days.at(-1)!).map((one) => ({
			...one,
			at: (place(one.day) / (length - 1)) * width,
			// A month that begins at the right edge is written inwards from it.
			end: (place(one.day) / (length - 1)) * width > width - 30
		}))
	);
	const said = $derived(read ? about(read) : words.strong.point);

	function key(event: KeyboardEvent, k: number) {
		const to = { ArrowRight: 1 - k, ArrowLeft: 1 - k, Home: 0, End: 1 }[event.key];
		if (to === undefined) return;
		event.preventDefault();
		view = VIEWS[to];
		(event.currentTarget as HTMLElement).parentElement!.querySelectorAll('button')[to].focus();
	}
	const names = $derived({
		river: words.strong.views.river,
		all: words.strong.views.all(countWords(data.events.length))
	});
</script>

<section class="pf-strong" aria-labelledby="pf-strong-h">
	<h2 id="pf-strong-h">{words.strong.title}</h2>
	<div class="picked">
		<div class="pf-tabs" role="tablist" aria-label={words.strong.views.name}>
			{#each VIEWS as one, k (one)}
				<button
					type="button"
					role="tab"
					id="pf-strong-{one}"
					aria-selected={view === one}
					aria-controls="pf-strong-panel"
					tabindex={view === one ? 0 : -1}
					onclick={() => (view = one)}
					onkeydown={(event) => key(event, k)}
				>
					{names[one]}
				</button>
			{/each}
		</div>
		<span class="day">{longDay(data.shown)}</span>
	</div>
	<div
		id="pf-strong-panel"
		role="tabpanel"
		aria-labelledby="pf-strong-{view}"
		bind:clientWidth={width}
	>
		{#if view === 'river'}
			<svg {width} height={height + 36} role="group" aria-label={words.strong.river}>
				{#each months as one (one.day)}
					<path class="month" d="M{one.at} 0V{height}" />
					{#if width > 600 || !one.thin}
						<text class={['tk', { end: one.end }]} x={one.end ? width : one.at + 2} y={height + 16}
							>{month(one.m)}</text
						>
						{#if one.year}
							<text
								class={['tk', { end: one.end }]}
								x={one.end ? width : one.at + 2}
								y={height + 31}>{one.year}</text
							>
						{/if}
					{/if}
				{/each}
				{#each river as one (one.event.id)}
					<a
						href={eventAddress(one.event.id)}
						data-sveltekit-reload
						aria-label={about(one.event)}
						onpointerenter={() => (read = one.event)}
						onfocus={() => (read = one.event)}
					>
						<path class="stream" d={one.d} fill={one.colour} />
					</a>
				{/each}
				{#each river as one (one.event.id)}
					{#if one.label}
						<text class="in" x={one.label.x} y={one.label.y + (one.label.two ? -2 : 5)}
							>{one.label.name}</text
						>
						{#if one.label.two}<text class="in small" x={one.label.x} y={one.label.y + 15}
								>{one.label.days}</text
							>{/if}
					{/if}
				{/each}
			</svg>
			{#if width < 700}
				<ul class="three">
					{#each river
						.filter((one) => one.rank < 3)
						.sort((a, b) => a.rank - b.rank) as one (one.event.id)}
						<li><i style:background={one.colour}></i>{name(one.event)}</li>
					{/each}
				</ul>
			{/if}
		{:else}
			<svg {width} height={circles.high} role="group" aria-label={words.strong.circles}>
				{#each circles.ticks as tick (tick.d)}
					<path class="month" d="M{tick.x} 0V{circles.high - 26}" />
					<text
						class={['tk', { mid: tick.d > 0 && tick.d < 250, end: tick.d >= 250 }]}
						x={tick.x}
						y={circles.high - 8}>{words.strong.days(tick.d)}</text
					>
				{/each}
				<circle class="reference" cx="14" cy="16" r={circles.reference} />
				<text class="tk" x={20 + circles.reference} y="20">{words.strong.reference}</text>
				{#each circles.made as one (one.event.id)}
					<a
						href={eventAddress(one.event.id)}
						data-sveltekit-reload
						aria-label={about(one.event)}
						onpointerenter={() => (read = one.event)}
						onfocus={() => (read = one.event)}
					>
						<circle
							cx={one.x}
							cy={one.y}
							r={one.r}
							fill={COLOURS[one.event.severity - 1] ?? COLOURS[1]}
						/>
					</a>
				{/each}
				{#each circles.made.slice(0, 3) as one (one.event.id)}
					{#if one.r * 2 > name(one.event).length * 7.6}
						<text class="in" x={one.x} y={one.y - 1}>{name(one.event)}</text>
						<text class="in small" x={one.x} y={one.y + 16}
							>{words.million((one.event.area / 1e6).toFixed(0))}</text
						>
					{/if}
				{/each}
			</svg>
		{/if}
	</div>
	<p class="read" aria-live="polite">{said}</p>
	<p class="source">
		{view === 'river' ? words.strong.river : words.strong.circles}
		{words.strong.source}
	</p>
</section>

<style>
	h2 {
		margin: 0 0 6px;
		font-size: 1.5rem;
		font-weight: 300;
	}
	svg {
		display: block;
		overflow: visible;
	}
	.month {
		stroke: rgb(207 230 239 / 0.08);
	}
	.stream {
		stroke: #050b14;
		stroke-width: 1.2;
	}
	circle {
		fill-opacity: 0.82;
	}
	a:focus-visible .stream,
	a:focus-visible circle {
		stroke: #fff;
		stroke-width: 2;
	}
	.tk {
		fill: #b9ced8;
		font-size: 12.5px;
	}
	.mid {
		text-anchor: middle;
	}
	.picked {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 4px 20px;
	}
	.day {
		color: var(--muted);
		font-size: 0.86rem;
	}
	.end {
		text-anchor: end;
	}
	.reference {
		fill: none;
		stroke: #b9ced8;
	}
	.three {
		display: grid;
		gap: 4px;
		margin: 8px 0 0;
		padding: 0;
		list-style: none;
		font-size: 0.86rem;
	}
	.three i {
		display: inline-block;
		inline-size: 10px;
		block-size: 10px;
		margin-inline-end: 8px;
		border-radius: 2px;
	}
	.in {
		paint-order: stroke;
		stroke: rgb(5 11 20 / 0.75);
		stroke-width: 3px;
		fill: #fff;
		font-size: 14px;
		font-weight: 500;
		text-anchor: middle;
		pointer-events: none;
	}
	.in.small {
		font-size: 12.5px;
		font-weight: 400;
	}
	.read {
		min-block-size: 3em;
		margin: 6px 0 0;
		font-size: 0.9rem;
	}
	.source {
		margin: 4px 0 0;
		color: var(--muted);
		font-size: 0.8rem;
	}
</style>
