<script lang="ts">
	import { science } from '#lib/strings/index.ts';
	import Drawing from './Drawing.svelte';

	let { alt, caption }: { alt: string; caption: string } = $props();

	const words = science.sinking;
	// Millions of years and metres, the four figures the science article on plates and ridges gives.
	// Only these are drawn: a line between them would be a shape the article does not give.
	const FLOOR = [
		[0, 2500],
		[25, 4300],
		[50, 5000],
		[100, 5700]
	] as const;
	const SEA = 46;
	const x = (age: number) => 50 + age * 2.7;
	const y = (depth: number) => SEA + depth * 0.035;
</script>

<Drawing name="sinking" height={356} label="{alt} {words.summary(FLOOR)}" {caption}>
	<text x="8" y="18" class="cd-ax">{words.sea}</text>
	<line x1="8" x2="352" y1={SEA} y2={SEA} class="cd-line cd-s2" />
	{#each FLOOR as [age, depth] (age)}
		<line x1={x(age)} x2={x(age)} y1={SEA} y2={y(depth)} class="cd-rule cd-dash" />
		<line
			data-floor="{age}:{depth}"
			x1={x(age) - 16}
			x2={x(age) + 16}
			y1={y(depth).toFixed(1)}
			y2={y(depth).toFixed(1)}
			class="cd-line cd-s0"
		/>
		<text x={x(age)} y={y(depth) + 20} text-anchor="middle" class="cd-ax">{words.about}</text>
		<text x={x(age)} y={y(depth) + 37} text-anchor="middle" class="cd-ax">
			{words.metres(depth)}
		</text>
		<text x={x(age)} y="304" text-anchor="middle" class="cd-ax">{age}</text>
	{/each}
	<text x="12" y="321" class="cd-ax">{words.crest}</text>
	<text x="180" y="344" text-anchor="middle" class="cd-ax">{words.age}</text>
</Drawing>
