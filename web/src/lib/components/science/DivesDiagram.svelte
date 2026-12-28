<script lang="ts">
	import { science } from '#lib/strings/index.ts';
	import Bars from './Bars.svelte';

	let { alt, caption }: { alt: string; caption: string } = $props();

	const words = science.dives;
	// Metres: the deepest dive that each of two tag studies recorded, as the science article on
	// mantas gives them.
	const DEEPEST = [1246, 1896];
	const rows = DEEPEST.map((value, n) => ({
		name: words.animals[n],
		value,
		stated: words.metres(value)
	}));
</script>

<Bars name="dives" {rows} label="{alt} {words.summary(rows)}" {caption} />
