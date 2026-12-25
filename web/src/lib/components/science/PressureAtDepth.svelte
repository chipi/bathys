<script lang="ts">
	import { science } from '#lib/strings/index.ts';
	import { metres, pressureAt } from './instruments.ts';

	const words = science.pressure;
	let depth = $state(10);
</script>

<div class="lab-tool sc-tool">
	<h3>{words.title}</h3>
	<label class="lab-l" for="d2">{science.depth} <output class="mono">{metres(depth)}</output></label
	>
	<input
		id="d2"
		type="range"
		min="0"
		max="10935"
		step="5"
		aria-label={words.slider}
		bind:value={depth}
	/>
	<p class="lab-big mono" aria-live="polite">{pressureAt(depth)}</p>
	<p class="stamp">{words.stamp}</p>
</div>
