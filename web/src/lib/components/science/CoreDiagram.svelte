<script lang="ts">
	import { science } from '#lib/strings/index.ts';
	import Drawing from './Drawing.svelte';

	let { alt, caption }: { alt: string; caption: string } = $props();

	const words = science.core;
	// Metres, as the science article on the kinds of reef gives them.
	const FUNAFUTI = 340;
	const ENEWETAK = 1270;
	const SHALLOW = 50;
	const y = (depth: number) => 44 + depth * 0.22;
	const WIDE = 22;
	const ONE = 192;
	const TWO = 308;
	// The rock below goes on to an unknown depth, and fades.
	const FADE = [1, 0.6, 0.3];
</script>

<Drawing
	name="core"
	height={442}
	label="{alt} {words.summary(FUNAFUTI, ENEWETAK, SHALLOW)}"
	{caption}
>
	{#each [0, 500, 1000] as depth (depth)}
		<line x1="68" x2="78" y1={y(depth)} y2={y(depth)} class="cd-rule" />
		<text x="66" y={y(depth) + 4} text-anchor="end" class="cd-ax">{words.metres(depth)}</text>
	{/each}
	<line x1="73" x2="73" y1={y(0)} y2={y(1400)} class="cd-rule" />
	<text x={ONE + WIDE / 2} y="22" text-anchor="middle" class="cd-l">{words.funafuti}</text>
	<text x={TWO + WIDE / 2} y="22" text-anchor="middle" class="cd-l">{words.enewetak}</text>
	<line x1="68" x2="352" y1={y(0)} y2={y(0)} class="cd-rule" />

	<path data-shallow={SHALLOW} d="M78 {y(0)}h6V{y(SHALLOW)}h-6" class="cd-line cd-s3" />
	{#each words.shallow as line, n (line)}
		<text x="80" y={y(SHALLOW) + 18 + n * 17} class="cd-ax">{line}</text>
	{/each}

	<rect
		data-limestone={FUNAFUTI}
		x={ONE}
		y={y(0)}
		width={WIDE}
		height={(y(FUNAFUTI) - y(0)).toFixed(1)}
		class="co-lime"
	/>
	<text x={ONE - 6} y={y(FUNAFUTI) + 4} text-anchor="end" class="cd-ax">
		{words.about(FUNAFUTI)}
	</text>
	{#each words.unfound as line, n (line)}
		<text x={ONE + WIDE / 2} y={y(440) + n * 17} text-anchor="middle" class="cd-ax">{line}</text>
	{/each}

	<rect
		data-limestone={ENEWETAK}
		x={TWO}
		y={y(0)}
		width={WIDE}
		height={(y(ENEWETAK) - y(0)).toFixed(1)}
		class="co-lime"
	/>
	{#each FADE as opacity, n (opacity)}
		<rect x={TWO} y={y(ENEWETAK) + n * 10} width={WIDE} height="10" {opacity} class="co-basalt" />
	{/each}
	<circle cx={TWO + WIDE / 2} cy={y(ENEWETAK) - 7} r="4" class="co-coral" />
	<text x={(ONE + WIDE + TWO) / 2} y={y(200)} text-anchor="middle" class="cd-ax">
		{words.limestone}
	</text>
	<text x={TWO - 6} y={y(ENEWETAK) + 4} text-anchor="end" class="cd-ax">
		{words.about(ENEWETAK)}
	</text>
	<text x={TWO - 6} y={y(ENEWETAK) + 24} text-anchor="end" class="cd-ax">{words.basalt}</text>

	<circle cx="14" cy="385" r="4" class="co-coral" />
	{#each words.corals as line, n (line)}
		<text x="26" y={390 + n * 18} class="cd-ax">{line}</text>
	{/each}
</Drawing>

<style>
	.co-lime {
		fill: #a89f86;
	}
	.co-basalt {
		fill: #56616a;
	}
	.co-coral {
		fill: var(--accent);
		stroke: #1f2b33;
	}
</style>
