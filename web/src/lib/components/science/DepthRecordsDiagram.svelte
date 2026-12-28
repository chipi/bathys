<script lang="ts">
	import { science } from '#lib/strings/index.ts';
	import Bars from './Bars.svelte';

	let { alt, caption }: { alt: string; caption: string } = $props();

	const words = science.depthrecords;
	// Metres, as the science article on how whales dive deep gives them.
	const DEEPEST = [2992, 2288, 1735, 1500];
	// Where a California sea lion's lungs collapsed: not a record of depth.
	const COLLAPSE = 225;
	const rows = [
		...DEEPEST.map((value, n) => ({
			name: words.animals[n],
			value,
			stated: n === 3 ? words.oneStudy(value) : words.metres(value)
		})),
		{ name: words.collapse, value: COLLAPSE, stated: words.about(COLLAPSE), mark: true }
	];
</script>

<Bars name="depthrecords" {rows} label="{alt} {words.summary(rows)}" {caption} />
