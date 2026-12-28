<script lang="ts">
	import { science } from '#lib/strings/index.ts';
	import { arrow } from './arrow.ts';
	import Drawing from './Drawing.svelte';

	let { alt, caption }: { alt: string; caption: string } = $props();

	const words = science.stripes;
	const CREST = 180;
	// Widths made up for the drawing, from the crest outwards; the two sides are each other's mirror.
	const WIDTHS = [22, 16, 34, 12, 26, 18, 30];
	const starts = WIDTHS.map((_, n) => WIDTHS.slice(0, n).reduce((sum, w) => sum + w, 0));
	const bands = [-1, 1].flatMap((side) =>
		WIDTHS.map((width, n) => ({
			side,
			n,
			width,
			x: side < 0 ? CREST - starts[n] - width : CREST + starts[n]
		}))
	);
</script>

<Drawing name="stripes" height={272} label="{alt} {words.summary}" {caption}>
	<text x="8" y="18" class="cd-ax">{words.above}</text>
	<text x={CREST} y="38" text-anchor="middle" class="cd-l">{words.ridge}</text>
	{#each bands as { side, n, width, x } (`${side} ${n}`)}
		<rect
			data-band="{side} {n % 2} {width}"
			{x}
			y="48"
			{width}
			height="140"
			class={n % 2 ? 'st-other' : 'st-one'}
		/>
	{/each}
	<line x1={CREST} x2={CREST} y1="44" y2="194" class="cd-line cd-s0 cd-dash" />
	<path d={arrow(CREST - 10, 206, 22, 206)} class="cd-line cd-s1" />
	<path d={arrow(CREST + 10, 206, 338, 206)} class="cd-line cd-s1" />
	<text x="22" y="226" class="cd-ax">{words.older}</text>
	<text x="338" y="226" text-anchor="end" class="cd-ax">{words.older}</text>
	<rect x="8" y="238" width="14" height="12" class="st-one" />
	<text x="28" y="249" class="cd-ax">{words.one}</text>
	<rect x="8" y="256" width="14" height="12" class="st-other" />
	<text x="28" y="267" class="cd-ax">{words.other}</text>
</Drawing>

<style>
	.st-one {
		fill: #56707d;
	}
	.st-other {
		fill: #1f2b33;
		stroke: #56707d;
	}
</style>
