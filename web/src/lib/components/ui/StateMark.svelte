<!-- The mark of a value that is unavailable. No other state is said; the data catalogue has words of
its own for a dataset’s status. -->
<script lang="ts">
	import { shell } from '#lib/strings/index.ts';

	let { state }: { state: 'current' | 'late' | 'unavailable' } = $props();
</script>

{#if state === 'unavailable'}
	<b class="st st-down">{shell.state.unavailable}</b>
{/if}
