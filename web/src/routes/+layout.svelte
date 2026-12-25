<script lang="ts">
	let { children } = $props();
</script>

{@render children()}

<style>
	:global(body) {
		max-inline-size: 40rem;
		margin-inline: auto;
		padding-inline: 1rem;
		font-family: system-ui, sans-serif;
		line-height: 1.5;
	}
</style>
