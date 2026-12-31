<!-- A quiet band between two parts of the page: one stripe a year, its colour the year's average up
to today's day of the year, or of the whole year while the newest has too few days for a stripe. -->
<script lang="ts">
	import { front as words } from '#lib/strings/pulse-front.ts';
	import type { PulseData } from './front.ts';

	let { data }: { data: PulseData } = $props();

	const STOPS: [number, number[]][] = [
		[0, [22, 58, 88]],
		[0.3, [48, 104, 132]],
		[0.5, [120, 146, 146]],
		[0.68, [214, 160, 84]],
		[0.85, [214, 92, 58]],
		[1, [158, 38, 66]]
	];
	const whole = $derived(data.stripes.at(-1)![0] < Number(data.last.slice(0, 4)));
	const values = $derived(data.stripes.map(([, v]) => v));
	const low = $derived(Math.min(...values));
	const high = $derived(Math.max(...values));

	function colour(q: number) {
		let i = 1;
		while (i < STOPS.length - 1 && STOPS[i][0] < q) i++;
		const [a, A] = STOPS[i - 1];
		const [b, B] = STOPS[i];
		const f = (q - a) / (b - a);
		return `rgb(${A.map((v, n) => Math.round(v + (B[n] - v) * f)).join()})`;
	}
</script>

<div class="pf-stripes">
	<div class="band" aria-hidden="true">
		{#each data.stripes as [year, value] (year)}
			<i style:background={colour((value - low) / (high - low || 1))}></i>
		{/each}
	</div>
	<p>
		<span>{data.stripes[0][0]}</span>
		<span>{whole ? words.stripes.whole : words.stripes.line}</span>
		<span>{data.stripes.at(-1)![0]}</span>
	</p>
	<div class="vh">
		<table>
			<caption>{words.stripes.alt}</caption>
			<thead>
				<tr><th scope="col">{words.stripes.year}</th><th scope="col">{words.stripes.value}</th></tr>
			</thead>
			<tbody>
				{#each data.stripes as [year, value] (year)}
					<tr><th scope="row">{year}</th><td>{value.toFixed(2)}</td></tr>
				{/each}
			</tbody>
		</table>
	</div>
</div>

<style>
	.band {
		display: flex;
		block-size: 22px;
		opacity: 0.9;
	}
	i {
		flex: 1;
	}
	p {
		display: flex;
		justify-content: space-between;
		gap: 12px;
		margin: 10px 0 0;
		padding-inline: var(--pf-edge);
		color: var(--muted);
		font-size: 0.86rem;
		text-align: center;
	}
</style>
