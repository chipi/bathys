<script lang="ts">
	import ShotCredit from '#lib/components/stories/ShotCredit.svelte';
	import type { Frame } from './types.ts';

	let { frame }: { frame: Frame } = $props();
</script>

{#if frame?.type === 'picture' && frame.drawn}
	<ShotCredit picture={{ own: true }} />
{/if}
