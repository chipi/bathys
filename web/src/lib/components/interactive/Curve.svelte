<!-- Depth against the time of day, with the moment shown marked on it. -->
<script lang="ts">
	import { interactive } from '#lib/strings/index.ts';
	import { clockOf, FOOT, valueAt } from './section.ts';
	import type { SectionView } from './types.ts';

	let { section, minute, label }: { section: SectionView; minute: number; label: string } =
		$props();

	const words = interactive.section;
	const [W, H, left, top, tall] = [360, 190, 56, 8, 150];
	const x = $derived((m: number) => left + (m / section.length) * (W - left - 4));
	const y = (metres: number) => top + (metres / 11500) * tall;
	const path = $derived(
		section.timeline.map(([m, feet]) => `${x(m).toFixed(1)} ${y(feet * FOOT).toFixed(1)}`)
	);
	// The longest stretch at the deepest is the stay on the floor.
	const landed = $derived(
		section.timeline.find(([, feet]) => feet === Math.max(...section.timeline.map((p) => p[1])))![0]
	);
	const left_ = $derived(
		section.timeline.findLast(
			([, feet]) => feet === Math.max(...section.timeline.map((p) => p[1]))
		)![0]
	);
</script>

<figure>
	<figcaption>{words.curve}</figcaption>
	<svg viewBox="0 0 {W} {H}" width="100%" role="img" aria-label={label}>
		<rect x={left} y={top} width={W - left - 4} height={tall} class="sea" />
		<path d="M{path.join(' L')}" class="way" />
		<line x1={x(minute)} x2={x(minute)} y1={top} y2={top + tall} class="now" />
		<circle cx={x(minute)} cy={y(valueAt(section.timeline, minute) * FOOT)} r="4" class="dot" />
		{#each [0, 5000, 10000] as metres (metres)}
			<text x={left - 5} y={y(metres) + 3} class="end">{interactive.metres(metres)}</text>
		{/each}
		<text x={x(landed / 2)} y={y(6500)} class="middle italic">
			{words.down(words.spent(landed))}
		</text>
		<text x={x((left_ + section.length) / 2)} y={y(6500)} class="middle italic">
			{words.up(words.spent(section.length - left_))}
		</text>
		<text x={left} y={top + tall + 16}>{clockOf(section.start, 0)}</text>
		<text x={W - 4} y={top + tall + 16} class="end">{clockOf(section.start, section.length)}</text>
	</svg>
</figure>

<style>
	figure {
		margin: 18px 0 0;
	}
	figcaption {
		font-size: 0.75rem;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		margin-bottom: 4px;
	}
	svg {
		display: block;
		max-width: 560px;
		fill: currentcolor;
		font-size: 10px;
	}
	.sea {
		fill: #dbe8ea;
		stroke: #23272b;
		stroke-width: 0.6;
	}
	.way {
		fill: none;
		stroke: #23272b;
		stroke-width: 1.6;
	}
	.now {
		stroke: #a5341f;
		stroke-width: 0.8;
	}
	.dot {
		fill: #a5341f;
		stroke: #f5f0e4;
		stroke-width: 1.5;
	}
	.middle {
		text-anchor: middle;
	}
	.end {
		text-anchor: end;
	}
	.italic {
		font:
			italic 400 11px 'Source Serif 4',
			Georgia,
			serif;
	}
</style>
