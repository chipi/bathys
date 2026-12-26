<script lang="ts">
	import { rung } from '#lib/pictures.ts';
	import Todo from '#lib/components/ui/Todo.svelte';
	import { feature } from '#lib/strings/index.ts';
	import Made from './Made.svelte';
	import { drawScale, lengthText } from './scale.ts';
	import type { Scale } from './types.ts';

	let { scale, colophonHref }: { scale: Scale; colophonHref: string | null } = $props();

	const at = $derived(drawScale(scale));
	const length = $derived(lengthText(scale.length));
</script>

<figure class="ft-fig ft-margin ft-scale">
	<p class="ft-label">{feature.toScale}</p>
	<svg
		class="sk"
		viewBox="0 0 {at.width} {at.height}"
		role="img"
		aria-label={feature.scaleAlt(scale.name, length)}
	>
		<image href={rung(scale.animal.src, 960)} x="0" y="0" width={at.aw} height={at.ah} />
		<path class="sc-r" d="M0 {at.ry} L{at.aw} {at.ry}" />
		{#each at.ticks as tick (tick)}
			<path class="sc-r" d="M{tick * at.px} {at.ry} L{tick * at.px} {at.ry + 5}" />
		{/each}
		<text class="sc-l" x="0" y={at.ry + 20}>0</text>
		<text class="sc-l" x={Math.max(at.aw, 60)} y={at.ry + 20} text-anchor="end">
			{length}{scale.unverified ? ' *' : ''}
		</text>
		<image href={rung(scale.diver.src, 480)} x="0" y={at.dy} width={at.dw} height={at.dh} />
		<text class="sc-l" x="0" y={at.dy + at.dh + 18}>{feature.diver}</text>
	</svg>
	<figcaption>
		{scale.name}, {length}.{scale.unverified ? feature.unverified : ''}
		<span class="stamp">
			{feature.illustration}
			<Made href={colophonHref} words={feature.howAllMade} />
		</span>
		{#if scale.unverified}<Todo note="scaleLength" />{/if}
	</figcaption>
</figure>
