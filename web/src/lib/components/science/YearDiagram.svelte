<script lang="ts">
	import { science } from '#lib/strings/index.ts';
	import { day, gap, H, heatwaveArea, L, mean, path, R, threshold, W, x, y } from './year.ts';

	let { alt, caption }: { alt: string; caption: string } = $props();

	const words = science.year;
	const peak = 228;
</script>

<figure class="sa-fig">
	<!-- svelte-ignore a11y_no_noninteractive_tabindex (the keyboard has to reach a box that scrolls) -->
	<div class="scroll" role="region" aria-label={science.diagram} tabindex="0">
		<svg viewBox="0 0 {W} {H}" role="img" aria-label={alt}>
			{#each [14, 18, 22, 26] as t (t)}
				<text x={L - 8} y={y(t) + 4} text-anchor="end" class="yf-ax">{t}°</text>
				<line x1={L} x2={W - R} y1={y(t)} y2={y(t)} class="yf-grid" />
			{/each}
			{#each [2, 3] as k (k)}
				<path d={path((d) => mean(d) + k * gap(d))} class="yf-cat" />
			{/each}
			<path d={heatwaveArea()} class="yf-hw" />
			<path d={path(mean)} class="yf-mean" />
			<path d={path(threshold)} class="yf-thr" />
			<path d={path((d) => day[d])} class="yf-day" />
			<line x1={x(peak)} x2={x(peak)} y1={y(mean(peak))} y2={y(day[peak])} class="yf-pk" />
			<text x={x(300)} y={y(mean(300)) + 18} class="yf-l yf-l-mean">{words.usual}</text>
			<text x={x(300)} y={y(threshold(300)) - 8} class="yf-l yf-l-thr">{words.threshold}</text>
			<text x={x(228)} y={y(day[218]) - 12} text-anchor="middle" class="yf-l yf-l-hw">
				{words.heatwave}
			</text>
			<text x={x(97)} y={y(day[97]) - 10} text-anchor="middle" class="yf-l">{words.short}</text>
			<text x={x(peak) + 6} y={y(mean(peak) + 1.6)} class="yf-l">{words.peak}</text>
			<!-- In January: by midsummer "severe" runs off the top and "strong" meets the heatwave's name. -->
			<text x={x(8)} y={y(mean(8) + 2 * gap(8)) - 5} class="yf-ax">{words.strong}</text>
			<text x={x(8)} y={y(mean(8) + 3 * gap(8)) - 5} class="yf-ax">{words.severe}</text>
			{#each words.months as month, k (month)}
				<text x={x(k * 61 + 15)} y={H - 10} class="yf-ax">{month}</text>
			{/each}
		</svg>
	</div>
	<figcaption class="stamp">{caption}</figcaption>
</figure>

<style>
	/* Far narrower than its own 760 units the labels would be under 12px, so the box scrolls instead. */
	.scroll {
		overflow-x: auto;
		min-width: 0;
		container-type: inline-size;
	}

	/* The fade at the right edge says that there is more, as on a table. */
	@media (max-width: 799px) {
		.scroll {
			-webkit-mask-image: linear-gradient(to right, #000 calc(100% - 36px), transparent);
			mask-image: linear-gradient(to right, #000 calc(100% - 36px), transparent);
		}
	}

	svg {
		min-width: 760px;
	}

	.yf-ax,
	.yf-l {
		font-size: 12px;
	}

	/* In a column a little narrower than the drawing it scales down whole: 15 units are still 12px. */
	@container (min-width: 610px) and (max-width: 759.98px) {
		svg {
			min-width: 0;
		}
		.yf-ax,
		.yf-l {
			font-size: 15px;
		}
	}
</style>
