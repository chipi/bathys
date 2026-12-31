<!-- A sentence with a Latin name in it: what stands between asterisks is set as one, in italics. -->
<script lang="ts">
	let { text }: { text: string } = $props();
</script>

{#each text.split('*') as part, at (at)}{#if at % 2}<i class="latin">{part}</i
		>{:else}{part}{/if}{/each}
