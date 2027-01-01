<!-- The state of a value. A reader page says only that one is unavailable; `status` is the data
catalogue's, which says current and late too. -->
<script lang="ts">
	import { shell } from '#lib/strings/index.ts';

	let { state, status = false }: { state: 'current' | 'late' | 'unavailable'; status?: boolean } =
		$props();
</script>

{#if status || state === 'unavailable'}
	<b class={['st', state === 'unavailable' ? 'st-down' : `st-${state}`]}>{shell.state[state]}</b>
{/if}
