<script lang="ts">
	import Prose from './Prose.svelte';
	import type { Prose as ProseText } from './types.ts';

	let { text, who }: { text: ProseText; who: string } = $props();
</script>

<blockquote class="ft-quote ft-wide">
	<p>“<Prose of={text} />”</p>
	<cite>{who}</cite>
</blockquote>
