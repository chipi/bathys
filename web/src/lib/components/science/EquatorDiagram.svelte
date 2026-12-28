<script lang="ts">
	import { science } from '#lib/strings/index.ts';
	import { arrow } from './arrow.ts';
	import Drawing from './Drawing.svelte';

	let { alt, caption }: { alt: string; caption: string } = $props();

	const words = science.equator;
	const WINDS = [80, 280];
</script>

<Drawing name="equator" height={266} label="{alt} {words.summary}" {caption}>
	<text x="180" y="18" text-anchor="middle" class="cd-ax">{words.winds}</text>
	{#each WINDS as x (x)}
		<circle data-wind="away" cx={x} cy="44" r="10" class="cd-line cd-s1" />
		<path d="M{x - 5} 39l10 10M{x + 5} 39l-10 10" class="cd-line cd-s1" />
	{/each}
	<rect x="8" y="70" width="344" height="130" class="eq-cold" />
	<path d="M8 70H162L140 118H8z" class="eq-warm" />
	<path d="M352 70H198L220 118H352z" class="eq-warm" />
	<line x1="8" x2="352" y1="70" y2="70" class="cd-rule" />
	<line x1="180" x2="180" y1="62" y2="78" class="cd-line cd-s0" />
	<text x="180" y="58" text-anchor="middle" class="cd-ax">{words.equator}</text>

	<path data-flow="south" d={arrow(160, 90, 60, 90)} class="cd-line cd-s1" />
	<path data-flow="north" d={arrow(200, 90, 300, 90)} class="cd-line cd-s1" />
	<path data-flow="up" d={arrow(180, 172, 180, 90)} class="cd-line cd-s2" />
	<text x="14" y="140" class="cd-ax">{words.cold}</text>
	<text x="188" y="162" class="cd-ax">{words.rises}</text>

	<text x="8" y="222" class="cd-l">{words.south}</text>
	<text x="352" y="222" text-anchor="end" class="cd-l">{words.north}</text>
	<text x="180" y="254" text-anchor="middle" class="cd-ax">{words.view}</text>
</Drawing>

<style>
	.eq-warm {
		fill: #2f6f86;
	}
	.eq-cold {
		fill: #17344a;
	}
</style>
