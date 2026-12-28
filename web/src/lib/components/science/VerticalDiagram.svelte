<script lang="ts">
	import { science } from '#lib/strings/index.ts';
	import Drawing from './Drawing.svelte';

	let { alt, caption }: { alt: string; caption: string } = $props();

	const words = science.vertical;
	// As the science article on the daily migration gives them: speeds in metres a second, minutes
	// from sunrise and sunset, and depths in metres.
	const RISE = 0.065;
	const SINK = 0.076;
	const BEFORE = 20;
	const AFTER = 20;
	const CLIMB = 400;
	const DAY = [350, 590] as const;
	// Assumed for the drawing: the article names no hours.
	const SUNRISE = 6;
	const SUNSET = 18;
	const leaves = SUNRISE - BEFORE / 60;
	const down = leaves + CLIMB / SINK / 3600;
	const back = SUNSET + AFTER / 60;
	const up = back - CLIMB / RISE / 3600;
	const x = (hour: number) => 56 + hour * 12;
	const y = (depth: number) => 44 + depth * 0.3;
	const layer = [
		[0, 0],
		[leaves, 0],
		[down, CLIMB],
		[up, CLIMB],
		[back, 0],
		[24, 0]
	];
</script>

<Drawing name="vertical" height={346} label="{alt} {words.summary(RISE, SINK, DAY)}" {caption}>
	<rect
		data-day="{DAY[0]}-{DAY[1]}"
		x={x(down)}
		y={y(DAY[0])}
		width={x(up) - x(down)}
		height={y(DAY[1]) - y(DAY[0])}
		class="cd-shade"
	/>
	{#each [0, 200, 400, 600] as depth (depth)}
		<line x1={x(0)} x2={x(24)} y1={y(depth)} y2={y(depth)} class="cd-rule" />
		<text x={x(0) - 6} y={y(depth) + 4} text-anchor="end" class="cd-ax">{words.metres(depth)}</text>
	{/each}
	{#each [[SUNRISE, words.sunrise], [SUNSET, words.sunset]] as const as [hour, name] (name)}
		<line x1={x(hour)} x2={x(hour)} y1="32" y2={y(600)} class="cd-rule cd-dash" />
		<text x={x(hour)} y="18" text-anchor="middle" class="cd-ax">{name}</text>
	{/each}
	<polyline
		data-layer={layer.map(([hour, depth]) => `${hour.toFixed(2)}:${depth}`).join(' ')}
		points={layer.map(([hour, depth]) => `${x(hour).toFixed(1)},${y(depth).toFixed(1)}`).join(' ')}
		class="cd-line cd-s2"
	/>
	{#each [0, 6, 12, 18, 24] as hour (hour)}
		<text x={x(hour)} y={y(600) + 18} text-anchor="middle" class="cd-ax">{hour}</text>
	{/each}
	<text x={x(12)} y={y(600) + 36} text-anchor="middle" class="cd-ax">{words.hour}</text>
	<text x="8" y="284" class="cd-ax">{words.sinks(SINK)}</text>
	<text x="8" y="302" class="cd-ax">{words.rises(RISE)}</text>
	<rect x="8" y="311" width="14" height="12" class="cd-shade" />
	<text x="28" y="322" class="cd-ax">{words.band(DAY)}</text>
	<text x="28" y="340" class="cd-ax">{words.voyage}</text>
</Drawing>
