<script lang="ts">
	import { shell } from '#lib/strings/index.ts';

	let { state }: { state: 'current' | 'late' | 'unavailable' } = $props();
</script>

<b class={['st', state === 'unavailable' ? 'st-down' : `st-${state}`]}>{shell.state[state]}</b>
