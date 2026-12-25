<script lang="ts">
	import { science } from '#lib/strings/index.ts';
	import { echoTime, metres } from './instruments.ts';

	const words = science.sound;
	let depth = $state(1000);
</script>

<div class="lab-tool sc-tool">
	<h3>{words.title}</h3>
	<label class="lab-l" for="d3">{words.label} <output class="mono">{metres(depth)}</output></label>
	<input
		id="d3"
		type="range"
		min="10"
		max="10935"
		step="5"
		aria-label={words.slider}
		bind:value={depth}
	/>
	<p class="lab-big mono" aria-live="polite">{echoTime(depth)}</p>
	<p class="stamp">{words.stamp}</p>
</div>
