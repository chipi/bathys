<script lang="ts">
	import { stories } from '#lib/strings/index.ts';
	import TableExhibit from './TableExhibit.svelte';
	import type { Verdict } from './types';

	let { title, caption, verdicts }: { title: string; caption: string; verdicts: Verdict[] } =
		$props();

	const rows = $derived(verdicts.map(({ idea, word, scope }) => [idea, word, scope]));
</script>

<TableExhibit {title} {caption} head={stories.score} {rows} />
