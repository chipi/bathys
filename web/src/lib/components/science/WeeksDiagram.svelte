<script lang="ts">
	import { science } from '#lib/strings/index.ts';
	import { ALERTS, COUNTS_FROM, days, EXAMPLE, stress, weekEnds } from './weeks.ts';

	let { alt, caption }: { alt: string; caption: string } = $props();

	const words = science.weeks;
	const { month, weeks } = EXAMPLE;
	const starts = month + COUNTS_FROM;
	const all = stress(days(weeks), month);
	const ends = weekEnds(all).map((end) => end.dhw);
	const peak = Math.max(...ends);
	const marks = ALERTS.map(([from]) => from)
		.filter((from) => from <= peak)
		.sort((a, b) => a - b);

	// The last week before the temperature holds one value to the end.
	const settled = weeks.findLastIndex((t) => t !== weeks.at(-1)) + 1;
	const stated = words.summary({
		month,
		starts,
		temperatures: weeks.slice(0, settled + 1),
		weeks: weeks.length,
		rise: ends.slice(0, ends.indexOf(peak) + 1),
		peak,
		holds: ends.lastIndexOf(peak) + 1,
		fall: ends.slice(ends.lastIndexOf(peak) + 1),
		marks
	});

	// Drawn 360 units wide, a phone's column, so that its labels need no scrolling there.
	const W = 360;
	const L = 34;
	const R = 8;
	const x = (day: number) => L + ((W - L - R) * day) / all.length;
	const sea = (t: number) => 42 + ((30.5 - t) / 3.5) * 168;
	const sum = (dhw: number) => 252 + ((10 - dhw) / 10) * 150;

	const steps = weeks
		.map((t, k) => `${k ? 'L' : 'M'}${x(k * 7)} ${sea(t)}H${x(k * 7 + 7)}`)
		.join('');
	// What stands above the hottest usual month, as one block a week.
	const hot = weeks.flatMap((t, k) =>
		t > month ? [{ k, t, counts: t - month >= COUNTS_FROM }] : []
	);
	const curve = `M${x(0)} ${sum(0)}${all.map((d, k) => `L${x(k + 1)} ${sum(d.dhw)}`).join('')}`;
	const labelled = [1, 4, 8, 12, 16, 20];
</script>

<figure class="sa-fig">
	<svg viewBox="0 0 {W} 446" role="img" aria-label="{alt} {stated}">
		<text x={L} y="18" class="wf-l">{words.made}</text>
		{#each hot as { k, t, counts } (k)}
			<rect
				x={x(k * 7)}
				y={sea(t)}
				width={x(7) - x(0)}
				height={sea(month) - sea(t)}
				class={['wf-hot', counts && 'counts']}
			/>
		{/each}
		{#each [month, starts, 30] as t (t)}
			<text x={L - 5} y={sea(t) + 4} text-anchor="end" class="wf-ax">{t}°</text>
		{/each}
		<line x1={L} x2={W - R} y1={sea(month)} y2={sea(month)} class="wf-month" />
		<line x1={L} x2={W - R} y1={sea(starts)} y2={sea(starts)} class="wf-starts" />
		<path d={steps} class="wf-sea" />
		<text x={x(31)} y={sea(30) - 9} text-anchor="middle" class="wf-l wf-l-hot">{words.hotspot}</text
		>
		<text x={W - R} y={sea(starts) - 7} text-anchor="end" class="wf-l wf-l-starts">
			{words.starts(COUNTS_FROM)}
		</text>
		<text x={W - R} y={sea(month) + 30} text-anchor="end" class="wf-l wf-l-month">
			{words.month(month)}
		</text>

		<text x={L} y={sum(10) - 9} class="wf-l">{words.sum}</text>
		{#each [0, ...marks] as dhw (dhw)}
			<line x1={L} x2={W - R} y1={sum(dhw)} y2={sum(dhw)} class={dhw ? 'wf-mark' : 'wf-base'} />
			<text x={L - 5} y={sum(dhw) + 4} text-anchor="end" class="wf-ax">{dhw}</text>
		{/each}
		<path d={curve} class="wf-curve" />

		{#each weeks.keys() as k (k)}
			<line x1={x(k * 7 + 3.5)} x2={x(k * 7 + 3.5)} y1={sum(0)} y2={sum(0) + 4} class="wf-base" />
		{/each}
		{#each labelled as week (week)}
			<text x={x(week * 7 - 3.5)} y={sum(0) + 19} text-anchor="middle" class="wf-ax">{week}</text>
		{/each}
		<text x={x(all.length / 2)} y={sum(0) + 37} text-anchor="middle" class="wf-ax"
			>{words.week}</text
		>
	</svg>
	<figcaption class="stamp">{caption}</figcaption>
</figure>

<style>
	/* No wider than this, so that the labels do not outgrow the text beside them. */
	svg {
		max-width: 480px;
		margin-inline: auto;
	}
	.wf-l {
		font: 600 13px var(--text-font, sans-serif);
		fill: #d7e3ea;
	}
	.wf-ax {
		font: 13px var(--mono-font);
		fill: var(--muted);
	}
	.wf-l-hot {
		fill: #ffb09a;
	}
	.wf-l-starts {
		fill: var(--accent);
	}
	.wf-l-month {
		fill: #9db3bf;
	}
	.wf-hot {
		fill: rgba(255, 122, 89, 0.22);
	}
	.wf-hot.counts {
		fill: rgba(255, 122, 89, 0.55);
	}
	.wf-month {
		stroke: #9db3bf;
		stroke-width: 1.5;
		stroke-dasharray: 5 4;
	}
	.wf-starts {
		stroke: var(--accent);
		stroke-width: 1.5;
	}
	.wf-sea {
		fill: none;
		stroke: #e8f1f5;
		stroke-width: 1.6;
	}
	.wf-mark {
		stroke: rgba(255, 255, 255, 0.28);
		stroke-dasharray: 3 3;
	}
	.wf-base {
		stroke: rgba(255, 255, 255, 0.3);
	}
	.wf-curve {
		fill: none;
		stroke: #ff7a59;
		stroke-width: 2;
	}
</style>
