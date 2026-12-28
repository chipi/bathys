<script lang="ts">
	import { science } from '#lib/strings/index.ts';
	import { arrow } from './arrow.ts';
	import Drawing from './Drawing.svelte';

	let { alt, caption }: { alt: string; caption: string } = $props();

	const words = science.coast;
</script>

<Drawing name="coast" height={262} label="{alt} {words.summary}" {caption}>
	<path d="M8 70H304L8 192z" class="up-cold" />
	<path d="M8 70H214L152 112H8z" class="up-warm" />
	<path d="M8 192L304 70L352 52V204H8z" class="up-land" />
	<line x1="8" x2="304" y1="70" y2="70" class="cd-rule" />

	<circle cx="272" cy="46" r="10" class="cd-line cd-s1" />
	<circle cx="272" cy="46" r="3" class="up-dot" />
	<text x="304" y="20" text-anchor="end" class="cd-ax">{words.wind}</text>

	<path data-flow="out" d={arrow(160, 90, 40, 90)} class="cd-line cd-s1" />
	{#each words.out as line, n (line)}
		<text x="8" y={44 + n * 17} class="cd-ax">{line}</text>
	{/each}
	<path data-flow="up" d={arrow(132, 132, 262, 78)} class="cd-line cd-s2" />
	{#each words.rises as line, n (line)}
		<text x="8" y={132 + n * 17} class="cd-ax">{line}</text>
	{/each}

	<text x="8" y="226" class="cd-l">{words.west}</text>
	<text x="352" y="226" text-anchor="end" class="cd-l">{words.east}</text>
	<text x="180" y="252" text-anchor="middle" class="cd-ax">{words.view}</text>
</Drawing>

<style>
	.up-warm {
		fill: #2f6f86;
	}
	.up-cold {
		fill: #17344a;
	}
	.up-land {
		fill: #3d464d;
		stroke: var(--muted);
	}
	.up-dot {
		fill: var(--ink);
	}
</style>
