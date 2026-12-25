<script lang="ts">
	import { science } from '#lib/strings/index.ts';
	import { metres } from './instruments.ts';

	const words = science.light;
	let depth = $state(10);
</script>

<figure class="sc-chart">
	<div class="absorb" role="img" aria-label={words.picture}>
		{#each words.colours as colour (colour.name)}
			<span style="--c:{colour.colour};--d:{colour.bar}">{colour.name}</span>
		{/each}
	</div>
	<div class="axis">
		{#each words.axis as mark (mark)}
			<span>{mark}</span>
		{/each}
	</div>
	<figcaption class="stamp">{words.caption}</figcaption>
</figure>
<div class="lab-tool sc-tool">
	<h3>{words.title}</h3>
	<label class="lab-l" for="d1">{science.depth} <output class="mono">{metres(depth)}</output></label
	>
	<input
		id="d1"
		type="range"
		min="0"
		max="300"
		step="1"
		aria-label={words.slider}
		bind:value={depth}
	/>
	<div class="lab-swatches" aria-live="polite">
		{#each words.colours as colour (colour.name)}
			<span
				class={{ gone: depth > colour.gone }}
				style="--c:{colour.colour}"
				aria-hidden={depth > colour.gone}>{colour.name}</span
			>
		{/each}
	</div>
	<p class="stamp">{words.stamp}</p>
</div>
