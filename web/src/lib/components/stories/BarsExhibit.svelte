<script lang="ts">
	import { stories } from '#lib/strings/index.ts';
	import type { Exhibit } from './types';

	let { exhibit }: { exhibit: Extract<Exhibit, { type: 'bars' }> } = $props();

	const at = (value: number) => (value / exhibit.max) * 100;
</script>

<figure class="s-chart s-bars">
	<p class="label">{exhibit.title}</p>
	<p class="stamp">{exhibit.unit}</p>
	<ul>
		{#each exhibit.rows as [label, value, extra] (label)}
			<li>
				<span>{label}</span>
				<i>
					<svg width="100%" height="14" aria-hidden="true">
						<rect class="bar" height="14" width="{Math.max(0.6, at(value))}%" />
						{#if Array.isArray(extra)}
							<g class="interval">
								<title>{stories.interval(extra[0], extra[1])}</title>
								<line class="span" x1="{at(extra[0])}%" x2="{at(extra[1])}%" y1="7" y2="7" />
								<line x1="{at(extra[0])}%" x2="{at(extra[0])}%" y1="3" y2="11" />
								<line x1="{at(extra[1])}%" x2="{at(extra[1])}%" y1="3" y2="11" />
							</g>
						{/if}
						{#if exhibit.mark}
							<line
								class="mark"
								x1="{at(exhibit.mark[0])}%"
								x2="{at(exhibit.mark[0])}%"
								y1="-4"
								y2="18"
							/>
						{/if}
					</svg>
				</i>
				<em
					>{extra === undefined ? value : `${value} `}{#if extra !== undefined}<small
							>{Array.isArray(extra) ? `${extra[0]}–${extra[1]}` : `(${extra})`}</small
						>{/if}</em
				>
			</li>
		{/each}
	</ul>
	{#if exhibit.mark}
		<p class="stamp s-mark">{stories.barsMark(exhibit.mark[1], exhibit.mark[0])}</p>
	{/if}
	<figcaption class="stamp">{exhibit.caption} {exhibit.source}.</figcaption>
</figure>

<style>
	svg {
		display: block;
		overflow: visible;
	}
	.bar {
		fill: var(--accent);
	}
	.interval line {
		stroke: var(--ink);
		stroke-width: 1;
	}
	.interval .span {
		stroke-width: 2;
	}
	.mark {
		stroke: var(--ink);
		stroke-width: 1;
		stroke-dasharray: 3 3;
	}
</style>
