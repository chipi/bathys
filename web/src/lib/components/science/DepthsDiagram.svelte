<script lang="ts">
	import { science } from '#lib/strings/index.ts';
	import Bars from './Bars.svelte';

	let { alt, caption }: { alt: string; caption: string } = $props();

	const words = science.depths;
	// Metres, as the table of the science article on trenches gives them, in its order.
	const DEEPS = [10924, 10816, 8378, 7432, 7187, 5551];
	const EVEREST = 8850;
	const rows = [
		...DEEPS.map((value, n) => ({ name: words.places[n], value, stated: words.metres(value) })),
		{ name: words.everest, value: EVEREST, stated: words.about(EVEREST), other: true }
	];
</script>

<Bars name="depths" {rows} label="{alt} {words.summary(rows)}" {caption} />
