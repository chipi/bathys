<script lang="ts">
	import { science } from '#lib/strings/index.ts';

	let { alt, caption }: { alt: string; caption: string } = $props();

	const words = science.below;
	const body = (cx: number) =>
		`M${cx - 95} 82 Q${cx - 40} 58 ${cx + 30} 74 L${cx + 92} 81 L${cx + 92} 84 L${cx + 30} 91 Q${cx - 40} 107 ${cx - 95} 82 Z`;
	const fins = (cx: number) =>
		`M${cx - 38} 66 L${cx - 22} 40 L${cx - 12} 66 Z M${cx - 38} 99 L${cx - 22} 125 L${cx - 12} 99 Z`;
	const lamps = Array.from({ length: 22 }, (_, k) => {
		const t = k / 21;
		const x = 300 + t * 160;
		const h = 15 * Math.sin(Math.PI * Math.min(1, t * 1.25)) ** 0.7;
		return [-0.5, 0.5].map((q) => ({ x: x.toFixed(1), y: (82.5 + q * h).toFixed(1) }));
	}).flat();
</script>

<figure class="sa-fig">
	<!-- svelte-ignore a11y_no_noninteractive_tabindex (the keyboard has to reach a box that scrolls) -->
	<div class="scroll" role="region" aria-label={science.diagram} tabindex="0">
		<svg viewBox="0 0 520 190" role="img" aria-label={alt}>
			<rect x="10" y="10" width="245" height="145" fill="#1d5278" />
			<rect x="265" y="10" width="245" height="145" fill="#1d5278" />
			<path d="{body(132)} {fins(132)}" fill="#03080f" />
			<path d="{body(387)} {fins(387)}" fill="#153d5c" />
			{#each lamps as lamp, k (k)}
				<circle cx={lamp.x} cy={lamp.y} r="3.6" fill="#2b6f9e" />
			{/each}
			<text x="132" y="177" text-anchor="middle" class="yf-l">{words.unlit}</text>
			<text x="387" y="177" text-anchor="middle" class="yf-l">{words.lit}</text>
		</svg>
	</div>
	<figcaption class="stamp">{caption}</figcaption>
</figure>

<style>
	.scroll {
		overflow-x: auto;
		min-width: 0;
	}

	svg {
		min-width: 545px;
	}
</style>
