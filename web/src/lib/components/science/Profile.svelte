<script lang="ts">
	import { science } from '#lib/strings/index.ts';
	import Drawing from './Drawing.svelte';
	import { metres, series, shortName, type Table } from './profile.ts';

	let {
		name,
		alt,
		caption,
		table,
		coldest
	}: { name: string; alt: string; caption: string; table: Table | null; coldest: number } =
		$props();

	const words = science.profile;
	const found = $derived(series(table));
	const stated = $derived(
		words.summary(
			found.map((s) => ({
				name: s.month ? `${s.place}, ${s.month}` : s.place,
				readings: s.readings.map((r): [string | null, string] => [
					r.depth ? metres(r.depth) : null,
					r.stated
				])
			}))
		)
	);
	const all = $derived(found.flatMap((s) => s.readings));
	const places = $derived([...new Set(found.map((s) => s.place))]);
	// One colour a place, and a dashed line for its second month.
	const looks = $derived(
		found.map((s, n) => ({
			colour: `cd-s${places.indexOf(s.place) % 4}`,
			dashed: found.slice(0, n).some((o) => o.place === s.place)
		}))
	);

	const L = 58;
	const R = 18;
	const HIGH = 300;
	const low = $derived(Math.min(coldest, ...all.map((r) => Math.floor(r.temperature))));
	const high = $derived(Math.max(30, ...all.map((r) => Math.ceil(r.temperature))));
	const deep = $derived(Math.max(...all.map((r) => r.depth)));
	const step = $derived(deep > 1000 ? 1000 : deep > 200 ? 100 : 50);
	const depths = $derived(Array.from({ length: Math.floor(deep / step) + 1 }, (_, n) => n * step));
	const top = $derived(found.length * 19 + 56);
	const x = (t: number) => L + ((360 - L - R) * (t - low)) / (high - low);
	const y = (depth: number) => top + (HIGH * depth) / deep;
</script>

<Drawing {name} height={top + HIGH + 12} label="{alt} {stated}" {caption}>
	{#each found as s, n (n)}
		<line
			x1="8"
			x2="30"
			y1={12 + n * 19}
			y2={12 + n * 19}
			class={['cd-line', looks[n].colour, looks[n].dashed && 'cd-dash']}
		/>
		<text x="36" y={16 + n * 19} class="cd-ax">
			{s.month ? `${shortName(s.place)}, ${s.month}` : shortName(s.place)}
		</text>
	{/each}
	<text x="8" y={top - 33} class="cd-ax">{words.depth}</text>
	<text x={360 - R} y={top - 33} text-anchor="end" class="cd-ax">{words.temperature}</text>
	{#each [0, 10, 20, 30] as t (t)}
		<line x1={x(t)} x2={x(t)} y1={top} y2={top + HIGH} class="cd-rule" />
		<text x={x(t)} y={top - 12} text-anchor="middle" class="cd-ax">{t}°</text>
	{/each}
	{#each depths as depth (depth)}
		<line x1={L - 4} x2={L} y1={y(depth)} y2={y(depth)} class="cd-rule" />
		<text x={L - 11} y={y(depth) + 4} text-anchor="end" class="cd-ax">{metres(depth)}</text>
	{/each}
	{#each found as s, n (n)}
		<path
			data-series={n}
			d={s.readings.map((r, k) => `${k ? 'L' : 'M'}${x(r.temperature)} ${y(r.depth)}`).join('')}
			class={['cd-line', looks[n].colour, looks[n].dashed && 'cd-dash']}
		/>
		{#each s.readings as r (r.depth)}
			<circle
				data-reading={r.stated}
				cx={x(r.temperature)}
				cy={y(r.depth)}
				r="3"
				class={['cd-line', looks[n].colour]}
			/>
		{/each}
	{/each}
</Drawing>
