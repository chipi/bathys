<script lang="ts">
	import { science } from '#lib/strings/index.ts';
	import { arrow } from './arrow.ts';
	import Drawing from './Drawing.svelte';

	let { alt, caption }: { alt: string; caption: string } = $props();

	const words = science.rays;
	const TOP = 52;
	const SLOWEST = 134;
	const BOTTOM = 262;
	// Speed against depth, with no scale: faster above and faster below the slowest layer.
	const speed = `M108 ${TOP}C100 ${TOP + 34} 34 ${SLOWEST - 34} 34 ${SLOWEST}C34 ${SLOWEST + 50} 72 ${BOTTOM - 40} 96 ${BOTTOM}`;
	// Two paths from one source, one setting out upwards and one downwards.
	const path = (way: 1 | -1) =>
		Array.from({ length: 101 }, (_, k) => {
			const x = 150 + k * 2;
			const y = SLOWEST - way * 24 * Math.sin((k / 100) * 2 * Math.PI);
			return `${k ? 'L' : 'M'}${x} ${y.toFixed(1)}`;
		}).join('');
</script>

<Drawing name="rays" height={296} label="{alt} {words.summary}" {caption}>
	<text x="8" y="18" class="cd-l">{words.speed}</text>
	<text x="352" y="18" text-anchor="end" class="cd-l">{words.paths}</text>
	<line x1="20" x2="20" y1={TOP} y2={BOTTOM} class="cd-rule" />
	<line x1="20" x2="128" y1={TOP} y2={TOP} class="cd-rule" />
	<path d={arrow(46, TOP - 12, 100, TOP - 12)} class="cd-line cd-s3" />
	<text x="8" y={BOTTOM + 22} class="cd-ax">{words.depth}</text>
	<path d={arrow(66, BOTTOM + 8, 66, BOTTOM + 28)} class="cd-line cd-s3" />
	<line x1="20" x2="352" y1={SLOWEST} y2={SLOWEST} class="cd-rule cd-dash" />
	<path d={speed} class="cd-line cd-s1" />
	<path data-ray="up" d={path(1)} class="cd-line cd-s2" />
	<path data-ray="down" d={path(-1)} class="cd-line cd-s0" />
	<circle cx="150" cy={SLOWEST} r="6" class="ry-source" />
	<text x="150" y={SLOWEST - 54} text-anchor="middle" class="cd-ax">{words.source}</text>
	<line x1="150" x2="150" y1={SLOWEST - 48} y2={SLOWEST - 8} class="cd-rule" />
	<text x="352" y={SLOWEST + 46} text-anchor="end" class="cd-ax">{words.slowest}</text>
</Drawing>

<style>
	.ry-source {
		fill: var(--ink);
	}
</style>
