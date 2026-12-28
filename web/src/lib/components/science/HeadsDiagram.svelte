<script lang="ts">
	import { science } from '#lib/strings/index.ts';
	import Drawing from './Drawing.svelte';
	import { shark } from './shark.ts';

	let { alt, caption }: { alt: string; caption: string } = $props();

	const words = science.heads;
	const LENGTH = 180;
	const TOP = 66;
	// Width of the head in per cent of the shark's length: a winghead's lies between the two.
	const WINGHEAD = [40, 50] as const;
	const BONNETHEAD = 20;
	const across = (percent: number) => (LENGTH * percent) / 100;
	const sharks = [
		{
			x: 96,
			head: 'bar' as const,
			name: words.winghead,
			percent: WINGHEAD[0],
			most: WINGHEAD[1],
			stated: words.share(WINGHEAD[0], WINGHEAD[1])
		},
		{
			x: 270,
			head: 'shovel' as const,
			name: words.bonnethead,
			percent: BONNETHEAD,
			most: BONNETHEAD,
			stated: words.atMost(BONNETHEAD)
		}
	];
</script>

<Drawing name="heads" height={284} label="{alt} {words.summary(WINGHEAD, BONNETHEAD)}" {caption}>
	{#each sharks as { x, head, name, percent, most, stated } (name)}
		<text {x} y="18" text-anchor="middle" class="cd-l">{name}</text>
		<text {x} y="38" text-anchor="middle" class="cd-ax">{stated}</text>
		<line
			x1={x - across(percent) / 2}
			x2={x + across(percent) / 2}
			y1="52"
			y2="52"
			class="cd-line cd-s2"
		/>
		{#each [-1, 1] as side (side)}
			{#if most > percent}
				<line
					x1={x + (side * across(percent)) / 2}
					x2={x + (side * across(most)) / 2}
					y1="52"
					y2="52"
					class="cd-line cd-s2 hd-range"
				/>
			{/if}
			<line
				x1={x + (side * across(percent)) / 2}
				x2={x + (side * across(percent)) / 2}
				y1="46"
				y2="58"
				class="cd-line cd-s2"
			/>
		{/each}
		<path
			data-head={percent}
			transform="translate({x} {TOP})"
			d={shark(head, across(percent), LENGTH)}
			class="hd-shark"
		/>
	{/each}
	<text x="180" y={TOP + LENGTH + 30} text-anchor="middle" class="cd-ax">{words.same}</text>
</Drawing>

<style>
	.hd-shark {
		fill: var(--muted);
	}
	.hd-range {
		stroke-dasharray: 3 3;
	}
</style>
