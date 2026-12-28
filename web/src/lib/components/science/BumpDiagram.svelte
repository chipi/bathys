<script lang="ts">
	import { science } from '#lib/strings/index.ts';
	import { arrow } from './arrow.ts';
	import Drawing from './Drawing.svelte';

	let { alt, caption }: { alt: string; caption: string } = $props();

	const words = science.bump;
	const SEA = 106;
	const FLOOR = 262;
	// The bump and the mountain share their middle.
	const sea = `M8 ${SEA}H80C128 ${SEA} 140 ${SEA - 18} 180 ${SEA - 18}C220 ${SEA - 18} 232 ${SEA} 280 ${SEA}H352`;
	const floor = `M8 ${FLOOR}H104L166 ${FLOOR - 86}Q180 ${FLOOR - 96} 194 ${FLOOR - 86}L256 ${FLOOR}H352`;
</script>

<Drawing name="bump" height={316} label="{alt} {words.summary}" {caption}>
	<path d="{sea}V{FLOOR}H8Z" class="bm-water" />
	<path data-surface d={sea} class="cd-line cd-s1" />
	<path data-mountain d="{floor}V{FLOOR + 12}H8Z" class="bm-rock" />
	<rect x="165" y="18" width="30" height="14" class="bm-craft" />
	<path d="M139 20h22v10h-22zM199 20h22v10h-22z" class="cd-line cd-s3" />
	<line x1="180" x2="180" y1="36" y2={SEA - 22} class="cd-line cd-s1 cd-dash" />
	<text x="8" y="24" class="cd-l">{words.satellite}</text>
	<text x="190" y="60" class="cd-ax">{words.radar}</text>
	<text x="8" y={SEA - 30} class="cd-ax">{words.bump[0]}</text>
	<text x="8" y={SEA - 12} class="cd-ax">{words.bump[1]}</text>
	<path d={arrow(70, 144, 128, 144)} class="cd-line cd-s1" />
	<path d={arrow(290, 144, 232, 144)} class="cd-line cd-s1" />
	<text x="16" y="168" class="cd-ax">{words.drawn}</text>
	<text x="180" y={FLOOR + 30} text-anchor="middle" class="cd-ax">{words.mountain}</text>
</Drawing>

<style>
	.bm-water {
		fill: #0f3247;
	}
	.bm-rock {
		fill: var(--muted);
	}
	.bm-craft {
		fill: var(--ink);
	}
</style>
