<!-- The craft as a flat outline beside things of known size, all to one scale. On a narrow screen the
names are numbers on the drawing and a list under it, so that none lies over another. -->
<script lang="ts">
	import type { Chart } from '#lib/model/size.ts';
	import { model as words } from '#lib/strings/model.ts';

	let { chart, name }: { chart: Chart; name: string } = $props();
</script>

<figure>
	<div class={['sc', chart.centred && 'sc-centred']}>
		<svg viewBox={chart.viewBox} role="img" aria-label={name}>
			{#each chart.ground as line (line.y)}
				<line x1={line.from} x2={line.to} y1={line.y} y2={line.y} />
			{/each}
			<path class="sc-craft" d={chart.craft} fill-rule="evenodd" />
			{#each chart.shapes as shape, index (index)}
				{#if 'circle' in shape}
					<circle
						class="sc-{shape.ink}"
						cx={shape.circle[0]}
						cy={shape.circle[1]}
						r={shape.circle[2]}
					/>
				{:else}
					<path class="sc-{shape.ink}" d={shape.path} />
				{/if}
			{/each}
		</svg>
		{#each chart.labels as label, index (label.text)}
			<p
				class={['sc-label', label.note && 'sc-note']}
				style:left="{label.x * 100}%"
				style:top="{label.y * 100}%"
				aria-hidden="true"
			>
				<span class="sc-number">{index + 1}</span><span class="sc-name">{label.text}</span>
			</p>
		{/each}
	</div>
	<figcaption>
		<ol aria-label={words.sizeView.list}>
			{#each chart.labels as label (label.text)}<li>{label.text}</li>{/each}
		</ol>
	</figcaption>
</figure>

<style>
	figure {
		margin: 12px 0 0;
	}
	.sc {
		position: relative;
		padding: 0;
		border-radius: var(--radius-img);
		background: #17191e;
	}
	svg {
		display: block;
		inline-size: 100%;
		block-size: auto;
		max-block-size: 80vh;
	}
	line {
		stroke: #2c363d;
		stroke-width: 2px;
		vector-effect: non-scaling-stroke;
	}
	.sc-craft {
		fill: #dfe6e9;
	}
	.sc-ink {
		fill: #8d99a1;
	}
	.sc-dark {
		fill: #101418;
	}
	p {
		position: absolute;
		translate: 0 -50%;
		margin: 0;
		font-size: 0.8rem;
		color: #e8e6df;
		white-space: nowrap;
		pointer-events: none;
	}
	.sc-centred p {
		translate: -50% -50%;
	}
	.sc-note {
		color: #9ca3a8;
	}
	.sc-number {
		display: none;
	}
	/* The list is for a reader who does not see the drawing, until the drawing has no room. */
	figcaption {
		position: absolute;
		inline-size: 1px;
		block-size: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}
	@media (max-width: 899px) {
		.sc p {
			translate: -50% -50%;
		}
		.sc-number {
			display: grid;
			place-items: center;
			inline-size: 18px;
			block-size: 18px;
			border-radius: 50%;
			background: rgb(2 6 12 / 0.8);
			font-size: 0.7rem;
		}
		.sc-name {
			display: none;
		}
		figcaption {
			position: static;
			inline-size: auto;
			block-size: auto;
			overflow: visible;
			clip-path: none;
		}
		ol {
			margin: 8px 0 0;
			font-size: 0.85rem;
		}
	}
</style>
