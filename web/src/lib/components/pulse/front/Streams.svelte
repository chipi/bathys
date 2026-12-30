<!-- Today's strong heatwaves: how each grew through the year, or all of them by how long they have
lasted and how large they were. -->
<script lang="ts">
	import { eventAddress } from '#lib/address.ts';
	import { front as words } from '#lib/strings/pulse-front.ts';
	import {
		capital,
		countWords,
		dayOfYear,
		million,
		month,
		shortName,
		type PulseData,
		type PulseEvent
	} from './front.ts';

	let { data }: { data: PulseData } = $props();

	const VIEWS = ['river', 'all'] as const;
	let view = $state<(typeof VIEWS)[number]>('river');
	let width = $state(1160);
	let read = $state<PulseEvent | null>(null);

	const year = $derived(data.last.slice(0, 4));
	// The months the rows above share: January to the last day held.
	const length = $derived(dayOfYear(data.seas.days.at(-1)!));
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

	// Each area day by day, from the days held of it: straight between them, then smoothed.
	const layers = $derived.by(() => {
		const made = data.events.map((event) => {
			const raw = new Array<number>(length).fill(0);
			const points = event.series.map(([d, a]) => [d.startsWith(year) ? dayOfYear(d) - 1 : 0, a]);
			for (let k = 0; k < points.length; k++) {
				const [from, a] = points[k];
				const [to, b] = points[k + 1] ?? [from, a];
				for (let i = from; i <= to && i < length; i++) {
					raw[i] = to === from ? a : a + ((b - a) * (i - from)) / (to - from);
				}
			}
			const values = raw.map((_, i) => {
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
			return { event, values, total: values.reduce((a, b) => a + b, 0) };
		});
		return made.filter((one) => one.total > 0).sort((a, b) => b.total - a.total);
	});

	const river = $derived.by(() => {
		const largest = layers.slice(0, 14);
		const order: typeof largest = [];
		largest.forEach((one, i) => (i % 2 ? order.unshift(one) : order.push(one)));
		const sum = Array.from({ length }, (_, i) => order.reduce((a, l) => a + l.values[i], 0));
		const scale = (height - 40) / Math.max(1, ...sum);
		const base = sum.map((s) => height / 2 - (s * scale) / 2);
		const x = (i: number) => (i / (length - 1)) * width;
		return order.map((one) => {
			const low = [...base];
			one.values.forEach((v, i) => (base[i] += v * scale));
			const high = [...base];
			const points = (a: number[]) => a.map((v, i) => `${x(i).toFixed(1)} ${v.toFixed(1)}`);
			const rank = largest.indexOf(one);
			const name = shortName(one.event.name ?? '');
			const days = words.strong.days(one.event.days);
			// A name stands in a stream only where it fits there whole.
			const half = Math.ceil(((name.length * 7.6 + 12) / 2 / width) * (length - 1));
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
				colour: SHADES[rank],
				dark: rank > 0,
				d: `M${points(low).join('L')}L${points(high).reverse().join('L')}Z`,
				label:
					best.room >= 18 ? { x: x(best.at), y: best.y, name, days, two: best.room > 36 } : null
			};
		});
	});

	const circles = $derived.by(() => {
		const narrow = width < 700;
		const k = Math.max(0.42, width / 1160);
		const most = Math.max(200, ...data.events.map((e) => e.days));
		const x = (d: number) => 20 * k + Math.sqrt(d / most) * (width - (narrow ? 70 : 150));
		const high = narrow ? 340 : 440;
		const made = [...data.events]
			.sort((a, b) => b.area - a.area)
			.map((event) => ({
				event,
				x: x(event.days),
				y: high / 2 - 14,
				r: Math.max(2.5, Math.sqrt(event.area / 1e6) * 15.5 * k)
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
			ticks: [7, 30, 60, 100, 150, 200].filter((d) => d <= most).map((d) => ({ d, x: x(d) }))
		};
	});

	const COLOURS = ['#deaa58', '#e77034', '#d9383c', '#a02463'];
	const months = $derived(
		Array.from({ length: 12 }, (_, m) => ({
			m,
			at: ((dayOfYear(`${year}-${String(m + 1).padStart(2, '0')}-01`) - 1) / (length - 1)) * width
		})).filter((one) => one.at < width - 20)
	);
	const said = $derived(
		read
			? words.strong.one(capital(read.name ?? ''), read.days, million(read.area))
			: words.strong.point
	);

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
	<div
		id="pf-strong-panel"
		role="tabpanel"
		aria-labelledby="pf-strong-{view}"
		bind:clientWidth={width}
	>
		{#if view === 'river'}
			<svg {width} height={height + 22} role="group" aria-label={words.strong.river}>
				{#each months as one (one.m)}
					<path class="month" d="M{one.at} 0V{height}" />
					{#if width > 600 || one.m % 2 === 0}<text class="tk" x={one.at + 2} y={height + 16}
							>{month(one.m)}</text
						>{/if}
				{/each}
				{#each river as one (one.event.id)}
					<a
						href={eventAddress(one.event.id)}
						data-sveltekit-reload
						aria-label={words.strong.one(
							capital(one.event.name ?? ''),
							one.event.days,
							million(one.event.area)
						)}
						onpointerenter={() => (read = one.event)}
						onfocus={() => (read = one.event)}
					>
						<path class="stream" d={one.d} fill={one.colour} />
					</a>
				{/each}
				{#each river as one (one.event.id)}
					{#if one.label}
						<text
							class={['in', { dark: one.dark }]}
							x={one.label.x}
							y={one.label.y + (one.label.two ? -2 : 5)}>{one.label.name}</text
						>
						{#if one.label.two}<text
								class={['in', 'small', { dark: one.dark }]}
								x={one.label.x}
								y={one.label.y + 15}>{one.label.days}</text
							>{/if}
					{/if}
				{/each}
			</svg>
		{:else}
			<svg {width} height={circles.high} role="group" aria-label={words.strong.circles}>
				{#each circles.ticks as tick (tick.d)}
					<path class="month" d="M{tick.x} 0V{circles.high - 26}" />
					<text class="tk mid" x={tick.x} y={circles.high - 8}>{words.strong.days(tick.d)}</text>
				{/each}
				{#each circles.made as one (one.event.id)}
					<a
						href={eventAddress(one.event.id)}
						data-sveltekit-reload
						aria-label={words.strong.one(
							capital(one.event.name ?? ''),
							one.event.days,
							million(one.event.area)
						)}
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
					{#if one.r * 2 > shortName(one.event.name ?? '').length * 7.6}
						<text class="in" x={one.x} y={one.y - 1}>{shortName(one.event.name ?? '')}</text>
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
		font-size: 11.5px;
	}
	.mid {
		text-anchor: middle;
	}
	.in {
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
	.in.dark {
		fill: #2a1206;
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
